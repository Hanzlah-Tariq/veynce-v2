"""R9: deposits. At most 5 or 6 weeks' rent, protected in an approved scheme within 30 days."""

from collections.abc import Sequence
from datetime import date
from decimal import ROUND_DOWN, Decimal

from app.evidence.sources import Cite
from app.models.readings import DepositTerms
from app.rules.common import (
    NOTHING,
    PERIODS_A_YEAR,
    Outcome,
    Rule,
    Tenancy,
    listed,
    pence,
    pounds,
)

RULE = Rule(
    id="R9",
    name="Deposit limit",
    topic="Deposit",
    effective_from=date(2019, 6, 1),
    status="verified",
    facts=("rent", "rent_frequency", "deposit"),
)
LIMIT = Cite(
    "tenant-fees-act-2019-schedule-1",
    "2(3)",
    "Tenant Fees Act 2019, Schedule 1, paragraph 2",
)
PROTECTION = Cite("housing-act-2004-section-213", "(3)", "Housing Act 2004, section 213(3)")
HIGH_RENT = Decimal(50_000)
PENNY = Decimal("0.01")
SCHEME_DETAILS = "You should get the scheme details within 30 days of paying it."


def yearly_rent(rent: Decimal, periods: int) -> Decimal:
    return rent * periods


def weeks_allowed(yearly: Decimal) -> int:
    return 5 if yearly < HIGH_RENT else 6


def cap(yearly: Decimal) -> Decimal:
    return (yearly * weeks_allowed(yearly) / 52).quantize(PENNY, ROUND_DOWN)


def check(readings: Sequence[DepositTerms], tenancy: Tenancy) -> Outcome:
    """Reads every deposit clause together: one can set the amount and another the protection."""
    main = next((r for r in readings if r.states_amount), readings[0])
    rent, deposit = tenancy.facts.rent, tenancy.facts.deposit
    periods = PERIODS_A_YEAR.get(tenancy.facts.rent_frequency or "other")
    if rent is None or periods is None or deposit is None:
        missing = [
            name
            for name, value in (
                ("the rent", rent),
                ("how often the rent is paid", periods),
                ("the deposit amount", deposit),
            )
            if value is None
        ]
        return Outcome(
            label="amber",
            case="r9_unknown",
            clause=main.clause,
            title="Deposit limit needs checking",
            summary=f"We don’t know {listed(missing)}, so we can’t check the limit.",
            why="A deposit can be at most 5 weeks’ rent, or 6 weeks’ rent when the yearly rent is "
            f"£50,000 or more. We need {listed(missing)} to check yours. {SCHEME_DETAILS}",
            what_to_do=f"Ask your landlord to confirm {listed(missing)}.",
            cite=LIMIT,
            values={"missing": listed(missing)},
        )

    yearly = yearly_rent(rent, periods)
    weeks = weeks_allowed(yearly)
    limit = cap(yearly)
    numbers = (
        ("Rent a year", pence(yearly)),
        (
            f"One week’s rent ({pounds(yearly)} ÷ 52)",
            pence((yearly / 52).quantize(PENNY, ROUND_DOWN)),
        ),
        (
            f"Limit: {weeks} weeks’ rent ({pounds(yearly)} ÷ 52 × {weeks}, rounded down to the "
            "penny)",
            pence(limit),
        ),
        ("Your deposit", pence(deposit)),
    )
    if deposit > limit:
        extra = pounds(deposit - limit)
        return Outcome(
            label="red",
            case="r9_over",
            clause=main.clause,
            title="Deposit is over the limit",
            summary=f"Your {pounds(deposit)} deposit is {extra} more than the limit of "
            f"{pounds(limit)}.",
            why=f"Your deposit is more than the legal limit of {pounds(limit)}, which is {weeks} "
            f"weeks’ rent. The extra {extra} is a banned payment.",
            what_to_do=f"Ask your landlord to return the {extra} over the limit, if you have paid "
            "it."
            if tenancy.signed
            else f"Ask your landlord to lower the deposit to {pounds(limit)} or less before you "
            "sign.",
            cite=LIMIT,
            numbers=numbers,
            total=("Over the limit", pence(deposit - limit)),
            values={
                "deposit": pounds(deposit),
                "rent": f"{pounds(rent)} {EVERY[periods]}",
                "limit": pounds(limit),
                "weeks": str(weeks),
                "extra": extra,
            },
        )

    for reading in readings:
        if reading.protection in ("not_protected", "later_than_30_days"):
            return not_protected(reading, tenancy)

    under = (
        f"Your {pounds(deposit)} deposit is {pounds(limit - deposit)} less than the limit of "
        f"{pounds(limit)}."
        if deposit < limit
        else f"Your {pounds(deposit)} deposit is the same as the limit."
    )
    total = ("Under the limit", pence(limit - deposit))
    if any(r.protection == "protected" for r in readings):
        when = "under £50,000" if weeks == 5 else "£50,000 or more"
        return Outcome(
            label="green",
            case="r9_ok",
            clause=main.clause,
            title="Deposit is within the limit",
            summary=under,
            why=f"A deposit can be at most {weeks} weeks’ rent when the yearly rent is {when}. "
            f"This deposit is within that limit. {SCHEME_DETAILS}",
            what_to_do=NOTHING,
            cite=LIMIT,
            numbers=numbers,
            total=total,
        )
    return Outcome(
        label="amber",
        case="r9_silent",
        clause=main.clause,
        title="Deposit protection is not mentioned",
        summary=f"{under} But the agreement does not say how it will be protected.",
        why="Your landlord must protect your deposit in an approved scheme within 30 days of "
        "getting it, and give you the scheme’s details by then. This agreement does not say so. "
        "Check you get scheme details within 30 days.",
        what_to_do="Ask your landlord which approved scheme will protect your deposit.",
        cite=PROTECTION,
        numbers=numbers,
        total=total,
    )


EVERY = {
    12: "a month",
    13: "every 4 weeks",
    26: "every 2 weeks",
    52: "a week",
    4: "every 3 months",
    1: "a year",
}


def not_protected(reading: DepositTerms, tenancy: Tenancy) -> Outcome:
    late = reading.protection == "later_than_30_days"
    return Outcome(
        label="red",
        case="r9_not_protected",
        clause=reading.clause,
        title="Deposit protection doesn’t follow the rules",
        summary="It gives your landlord more than 30 days to protect your deposit."
        if late
        else "It says your deposit won’t be protected in a scheme.",
        why="Your landlord must protect your deposit in an approved scheme within 30 days of "
        "getting it, and give you the scheme’s details by then. This clause doesn’t match the law.",
        what_to_do="Ask your landlord which approved scheme your deposit is in, and for the "
        "scheme’s details."
        if tenancy.signed
        else "Ask your landlord to change this before you sign, so your deposit is protected in "
        "an approved scheme within 30 days.",
        cite=PROTECTION,
        values={
            "problem": "gives more than 30 days to protect the deposit"
            if late
            else "says the deposit won’t be protected in a scheme"
        },
    )
