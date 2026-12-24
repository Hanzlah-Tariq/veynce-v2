"""The two key dates: the deposit protection deadline and the earliest rent rise."""

from datetime import date, timedelta

from app.models.agreement import Facts, LastRise
from app.models.report import KeyDate
from app.rules.common import LAW_CHANGED, YEAR, Tenancy, add_months, next_rent_day

PROTECT_WITHIN = timedelta(days=29)
"""30 days that include the day the landlord gets the deposit."""


def deposit_protection(tenancy: Tenancy) -> KeyDate:
    paid = tenancy.facts.deposit_paid_on if tenancy.signed else None
    return KeyDate(kind="deposit_protection", on=paid + PROTECT_WITHIN if paid else None)


def rent_rise(tenancy: Tenancy) -> KeyDate | None:
    """None when we can't know it: a missing fact, or a last rise we can't rely on."""
    counted_from = last_change(tenancy.facts)
    if counted_from is None:
        return None
    frequency = tenancy.facts.rent_frequency
    rise = next_rent_day(counted_from, frequency, counted_from + YEAR)
    if rise and rise < tenancy.today:
        rise = next_rent_day(counted_from, frequency, two_months_on(tenancy.today))
    if rise is None:
        return None
    return KeyDate(kind="rent_rise", on=rise, form_4a_by=add_months(rise, -2))


def two_months_on(day: date) -> date:
    later = add_months(day, 2)
    # 31 December has no 31 February, so wait for the next day.
    return later if later.day == day.day else later + timedelta(days=1)


def last_change(facts: Facts) -> date | None:
    rise = facts.last_rise
    if rise == "none":
        return facts.start_date
    if isinstance(rise, LastRise) and (rise.by == "notice" or rise.on < LAW_CHANGED):
        return rise.on
    return None
