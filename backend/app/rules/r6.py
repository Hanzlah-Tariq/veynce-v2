"""R6: how and when rent can go up. Once a year, not in the first year, Form 4A, 2 months."""

from app.evidence.sources import Cite
from app.models.readings import RentIncrease
from app.rules.common import LAW_CHANGED, NOTHING, YEAR, Outcome, Rule, Tenancy

RULE = Rule(
    id="R6",
    name="How rent can go up",
    topic="Rent increase",
    effective_from=LAW_CHANGED,
    status="verified",
    facts=("start_date", "last_rise"),
)
SOURCE = Cite(
    "govuk-overview-for-tenants",
    "rent-increases",
    "GOV.UK: Renters’ Rights Act overview for tenants",
    "They must use Form 4A and give you at least 2 months’ notice.",
)
# Two months are 59 to 62 days, so a notice of 59 to 61 days may or may not be long enough.
SHORTEST_TWO_MONTHS, LONGEST_TWO_MONTHS = 59, 62


def check(reading: RentIncrease, tenancy: Tenancy) -> Outcome:
    start = tenancy.facts.start_date
    if reading.months_between_rises is not None and reading.months_between_rises < 12:
        return red(reading, tenancy, "It lets the rent go up more than once a year.")
    if (reading.first_rise_after_months is not None and reading.first_rise_after_months < 12) or (
        reading.first_rise_on and start and reading.first_rise_on < start + YEAR
    ):
        return red(reading, tenancy, "It lets the rent go up in the first year.")
    if (reading.notice_months is not None and reading.notice_months < 2) or (
        reading.notice_days is not None and reading.notice_days < SHORTEST_TWO_MONTHS
    ):
        return red(reading, tenancy, "It gives you less than 2 months’ notice.")
    if reading.own_method in ("letter", "email", "agreement"):
        return red(
            reading,
            tenancy,
            "It lets the rent go up without Form 4A (the official form for a rent increase).",
        )
    if reading.first_rise_on and not start:
        return amber(
            reading,
            "We don’t know the tenancy start date, so we can’t tell if this rise is in the first "
            "year.",
            "Rent can go up once a year, not in the first year, and only with at least 2 months’ "
            "notice on Form 4A. We need the tenancy start date to check this clause.",
        )
    two_months = (reading.notice_months or 0) >= 2 or (
        reading.notice_days or 0
    ) >= LONGEST_TWO_MONTHS
    if reading.months_between_rises and reading.legal_route and two_months:
        return Outcome(
            label="green",
            case="r6_ok",
            clause=reading.clause,
            title="Rent increases follow the rules",
            summary="You get at least 2 months’ notice on Form 4A (the official form for a rent "
            "increase).",
            why="Rent can go up once a year, not in the first year, and only with at least 2 "
            "months’ notice on Form 4A. This clause says the same.",
            what_to_do=NOTHING,
            cite=SOURCE,
        )
    return amber(
        reading,
        "It does not say you get 2 months’ notice on Form 4A (the official form for a rent "
        "increase).",
        "Rent can go up once a year, not in the first year, and only with at least 2 months’ "
        "notice on Form 4A. This clause does not say how.",
    )


def red(reading: RentIncrease, tenancy: Tenancy, summary: str) -> Outcome:
    return Outcome(
        label="red",
        case="r6_breaks_rules",
        clause=reading.clause,
        title="Rent increases don’t follow the rules",
        summary=summary,
        why="This clause doesn’t match the legal process. Rent can only go up once a year, not "
        "in your first year, using Form 4A with at least 2 months’ notice. If you think the new "
        "rent is above the market rate, you can ask the First-tier Tribunal to decide; the "
        "tribunal must get your application before the new rent starts.",
        what_to_do="Ask your landlord to confirm any rise will use Form 4A with at least 2 "
        "months’ notice."
        if tenancy.signed
        else "Ask your landlord to change this clause before you sign, so any rise uses Form 4A "
        "with at least 2 months’ notice.",
        cite=SOURCE,
        values={"words": reading.words},
    )


def amber(reading: RentIncrease, summary: str, why: str) -> Outcome:
    return Outcome(
        label="amber",
        case="r6_unclear",
        clause=reading.clause,
        title="Rent increase notice is unclear",
        summary=summary,
        why=why,
        what_to_do="Ask your landlord to confirm any rise will use Form 4A with at least 2 "
        "months’ notice.",
        cite=SOURCE,
        values={"words": reading.words},
    )
