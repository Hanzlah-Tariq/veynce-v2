"""R2a: rent paid before the tenancy starts. At most the initial rent, and none before signing."""

from decimal import Decimal

from app.evidence.sources import Cite
from app.models.readings import UpfrontRent
from app.rules.common import (
    LAW_CHANGED,
    NOTHING,
    PERIOD_DAYS,
    DoesNotApply,
    Outcome,
    Rule,
    Tenancy,
    listed,
    pence,
    pounds,
)

RULE = Rule(
    id="R2a",
    name="Rent before you move in",
    topic="Rent in advance",
    effective_from=LAW_CHANGED,
    status="verified",
    facts=("signing_date", "start_date", "rent", "rent_frequency"),
)
SOURCE = Cite(
    "govuk-overview-for-tenants",
    "rent-in-advance",
    "GOV.UK: Renters’ Rights Act overview for tenants",
    "you can be asked to pay a maximum of 1 month’s rent in advance.",
)
BEFORE_SIGNING = Cite(
    "tenant-fees-act-2019-schedule-1",
    "1(1A)",
    "Tenant Fees Act 2019, Schedule 1, paragraph 1",
)
RENT_ROW = {
    "monthly": "Rent a month",
    "four_weekly": "Rent every 4 weeks",
    "fortnightly": "Rent every 2 weeks",
    "weekly": "Rent a week",
}


# ponytail: each clause is checked alone. Two clauses that each ask for the first month's rent
# both pass, because they may describe the same payment. Add them up if evals show real cases.
def check(reading: UpfrontRent, tenancy: Tenancy) -> Outcome | DoesNotApply:
    if reading.due == "from_start":
        return DoesNotApply("no rent due before you move in")
    if tenancy.signing_date is None:
        return unknown(
            reading,
            "We don’t know when the agreement was signed.",
            "The limit on rent before you move in covers agreements signed on or after 1 May "
            "2026. We need the signing date to tell if it covers yours.",
            "the date the agreement was signed",
        )
    if tenancy.signed_before_change:
        return DoesNotApply("signed before 1 May 2026")
    if reading.due == "before_signing":
        return before_signing(reading, tenancy)
    if tenancy.homelessness_let:
        return DoesNotApply("homelessness let")

    rent, frequency = tenancy.facts.rent, tenancy.facts.rent_frequency
    if frequency in ("quarterly", "yearly"):
        return unknown(
            reading,
            "The rent is not paid monthly, so we can’t work out the limit.",
            "Before the start date, a landlord can only ask for the first month’s rent. Rent paid "
            "every 3 months or every year has to change to monthly, and we don’t work out the new "
            "monthly amount.",
            "how much the rent is each month",
        )
    missing = [
        name
        for name, known in (
            ("the rent", rent is not None),
            ("how often it is paid", frequency not in (None, "other")),
        )
        if not known
    ]
    if rent is None or frequency is None or frequency == "other":
        return unknown(
            reading,
            f"We don’t know {listed(missing)}, so we can’t work out the limit.",
            "Before the start date, a landlord can only ask for the first month’s rent, or the "
            "first 28 days’ rent if it is paid more often. We need "
            f"{listed(missing)} to check this clause.",
            listed(missing),
        )

    asked = reading.amount
    if asked is None and reading.months and frequency == "monthly":
        asked = reading.months * rent
    if asked is None:
        return unknown(
            reading,
            "It does not say how much rent is due before the start date.",
            "Before the start date, a landlord can only ask for the first month’s rent, or the "
            "first 28 days’ rent if it is paid more often. This clause does not say how much.",
            "how much rent is due before the tenancy starts",
        )

    if days := PERIOD_DAYS.get(frequency):
        limit, limit_name = rent * (28 // days), "the first 4 weeks’ rent"
    else:
        limit, limit_name = rent, "the first month’s rent"
    summary = (
        f"{pounds(asked)} is asked for before the start date. The limit is {pounds(limit)}, "
        f"{limit_name}."
    )
    if asked <= limit:
        return Outcome(
            label="green",
            case="r2a_ok",
            clause=reading.clause,
            title=f"Only {limit_name} is due up front"
            if asked == limit
            else "Rent before you move in is within the limit",
            summary=summary,
            why=f"Between signing and the start date, a landlord can only ask for {limit_name}. "
            "This clause asks for no more than that.",
            what_to_do=NOTHING,
            cite=SOURCE,
        )
    return over(reading, tenancy, asked, limit, limit_name, summary, RENT_ROW[frequency], rent)


def over(
    reading: UpfrontRent,
    tenancy: Tenancy,
    asked: Decimal,
    limit: Decimal,
    limit_name: str,
    summary: str,
    rent_row: str,
    rent: Decimal,
) -> Outcome:
    numbers = [(rent_row, pence(rent)), ("Asked before the start date", pence(asked))]
    if limit != rent:
        numbers.insert(1, ("Limit: first 4 weeks’ rent", pence(limit)))
    return Outcome(
        label="red",
        case="r2a_over",
        clause=reading.clause,
        title="Too much rent before you move in",
        summary=summary,
        why="This clause asks for more rent before your tenancy starts than the law allows. Your "
        f"landlord can only require {pounds(limit)}, {limit_name}. The rest of this term has no "
        "effect.",
        what_to_do=f"Ask your landlord to return anything you paid above {limit_name}, "
        f"{pounds(limit)}."
        if tenancy.signed
        else f"Ask to pay only {limit_name}, {pounds(limit)}, before the tenancy starts.",
        cite=SOURCE,
        numbers=tuple(numbers),
        total=("Over the limit", pence(asked - limit)),
        values={"asked": pounds(asked), "limit": pounds(limit), "limit_name": limit_name},
    )


def before_signing(reading: UpfrontRent, tenancy: Tenancy) -> Outcome:
    return Outcome(
        label="red",
        case="r2a_before_signing",
        clause=reading.clause,
        title="Rent is asked for before you sign",
        summary="It asks for rent before the tenancy agreement is signed.",
        why="Your landlord can’t ask for, encourage or accept rent before you sign the tenancy "
        "agreement. This payment is banned.",
        what_to_do="If you paid rent before you signed, ask your landlord to return it."
        if tenancy.signed
        else "Ask your landlord to change this, so no rent is due until the agreement is signed.",
        cite=BEFORE_SIGNING,
    )


def unknown(reading: UpfrontRent, summary: str, why: str, missing: str) -> Outcome:
    return Outcome(
        label="amber",
        case="r2a_unknown",
        clause=reading.clause,
        title="Rent before you move in needs checking",
        summary=summary,
        why=why,
        what_to_do=f"Ask your landlord to confirm {missing}.",
        cite=SOURCE,
        values={"missing": missing},
    )
