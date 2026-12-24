"""What the 5 rules share: the tenancy they read, the result they give, money and dates."""

from calendar import monthrange
from collections.abc import Mapping
from dataclasses import dataclass, field
from datetime import date, timedelta
from decimal import Decimal
from typing import Literal

from app.evidence.sources import Cite
from app.models.agreement import Facts, Frequency
from app.models.report import Label
from app.models.status import RuleId

LAW_CHANGED = date(2026, 5, 1)
YEAR = timedelta(weeks=52)

PERIODS_A_YEAR: Mapping[Frequency, int] = {
    "monthly": 12,
    "four_weekly": 13,
    "fortnightly": 26,
    "weekly": 52,
    "quarterly": 4,
    "yearly": 1,
}
PERIOD_DAYS: Mapping[Frequency, int] = {"weekly": 7, "fortnightly": 14, "four_weekly": 28}


@dataclass(frozen=True)
class Rule:
    id: RuleId
    name: str
    topic: str
    """The short label above the clause in the PDF."""
    effective_from: date
    status: Literal["draft", "verified", "paused"]
    facts: tuple[str, ...]


@dataclass(frozen=True)
class Tenancy:
    """The facts as the rules see them."""

    facts: Facts
    signed: bool
    today: date
    homelessness_let: bool = False
    """Read from the agreement; the renter isn't asked."""

    @property
    def signing_date(self) -> date | None:
        return self.facts.signing_date if self.signed else self.today

    @property
    def signed_before_change(self) -> bool:
        return self.signing_date is not None and self.signing_date < LAW_CHANGED


@dataclass(frozen=True)
class DoesNotApply:
    reason: str


@dataclass(frozen=True)
class Outcome:
    label: Label
    case: str
    """Names the result, and picks its landlord question."""
    clause: str
    title: str
    summary: str
    why: str
    what_to_do: str
    cite: Cite
    numbers: tuple[tuple[str, str], ...] = ()
    total: tuple[str, str] | None = None
    values: Mapping[str, str] = field(default_factory=dict[str, str])
    """What the landlord question needs filled in."""


NOTHING = "Nothing to do."


def pounds(amount: Decimal) -> str:
    """£1,200, or £1,384.61 when there are pence."""
    return f"£{amount:,.0f}" if amount == amount.to_integral_value() else f"£{amount:,.2f}"


def pence(amount: Decimal) -> str:
    """Always with pence, for tables: £1,200.00."""
    return f"£{amount:,.2f}"


def long_date(day: date) -> str:
    return f"{day.day} {day:%B %Y}"


def listed(items: list[str]) -> str:
    return " and ".join(filter(None, [", ".join(items[:-1]), items[-1]]))


def add_months(day: date, months: int) -> date:
    """The same day of a later or earlier month, or that month's last day."""
    year, month = divmod(day.year * 12 + day.month - 1 + months, 12)
    return date(year, month + 1, min(day.day, monthrange(year, month + 1)[1]))


def next_rent_day(first: date, frequency: Frequency | None, not_before: date) -> date | None:
    """The first day of a rent period on or after a date, counting periods from `first`."""
    if frequency is None or frequency == "other":
        return None
    if days := PERIOD_DAYS.get(frequency):
        periods = max(0, -(-(not_before - first).days // days))
        return first + timedelta(days=days * periods)
    # Longer periods run month to month, because R12 replaces them.
    months = max(0, (not_before.year - first.year) * 12 + not_before.month - first.month)
    day = add_months(first, months)
    return day if day >= not_before else add_months(first, months + 1)
