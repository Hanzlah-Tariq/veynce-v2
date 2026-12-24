"""R1: rent review clauses. From 1 May 2026 rent only goes up through the Form 4A process."""

from app.evidence.sources import Cite
from app.models.agreement import LastRise
from app.models.readings import RentIncrease
from app.rules.common import (
    LAW_CHANGED,
    NOTHING,
    YEAR,
    Outcome,
    Rule,
    Tenancy,
    long_date,
    next_rent_day,
)

RULE = Rule(
    id="R1",
    name="Rent review clauses",
    topic="Rent review clauses",
    effective_from=LAW_CHANGED,
    status="verified",
    facts=("last_rise",),
)
SOURCE = Cite(
    "housing-act-1988-section-13",
    "(4A)",
    "Housing Act 1988, section 13(4A)",
    "any provision relating to an assured tenancy to which this section applies is of no effect "
    "so far as it provides that the rent for a particular period of the tenancy must or may be "
    "greater than the rent for the previous period otherwise than by virtue of a notice, "
    "determination or agreement mentioned in this subsection.",
)
METHODS = {
    "amount": "It sets a fixed rise. Fixed rises no longer apply.",
    "formula": "It uses a formula to raise the rent, such as inflation. These rises no longer "
    "apply.",
    "letter": "It lets your landlord raise the rent by letter. Only Form 4A (the official form "
    "for a rent increase) can do that.",
    "email": "It lets your landlord raise the rent by email. Only Form 4A (the official form "
    "for a rent increase) can do that.",
    "agreement": "It lets the rent go up by agreement. Form 4A (the official form for a rent "
    "increase) is needed even if you agree.",
}


def check(reading: RentIncrease, tenancy: Tenancy) -> Outcome:
    if reading.legal_route and not reading.own_method:
        return Outcome(
            label="green",
            case="r1_ok",
            clause=reading.clause,
            title="No fixed or inflation-linked rises",
            summary=f"Clause {reading.clause} does not set a fixed rise or link the rent to "
            "inflation.",
            why="Fixed rises or rises linked to inflation no longer apply. This agreement has "
            "neither.",
            what_to_do=NOTHING,
            cite=SOURCE,
        )
    if reading.own_method:
        return Outcome(
            label="red",
            case="r1_own_method",
            clause=reading.clause,
            title="Rent review clause no longer applies",
            summary=METHODS[reading.own_method],
            why="This clause can’t be used to raise your rent any more. Your landlord can only "
            "increase rent once a year, using Form 4A with at least 2 months’ notice."
            + last_rise_note(tenancy),
            what_to_do="If your landlord uses this clause to raise your rent, ask for Form 4A "
            "with at least 2 months’ notice."
            if tenancy.signed
            else "Ask your landlord to take this clause out, or change it to use Form 4A, before "
            "you sign.",
            cite=SOURCE,
            values={"words": reading.words},
        )
    return Outcome(
        label="amber",
        case="r1_unclear",
        clause=reading.clause,
        title="Rent review clause is unclear",
        summary="It lets the rent go up, but does not name Form 4A (the official form for a rent "
        "increase).",
        why="Rent can only go up once a year, using Form 4A with at least 2 months’ notice. This "
        "clause does not say how the rent goes up.",
        what_to_do="Ask your landlord to confirm any rise will use Form 4A with at least 2 "
        "months’ notice.",
        cite=SOURCE,
        values={"words": reading.words},
    )


def last_rise_note(tenancy: Tenancy) -> str:
    rise = tenancy.facts.last_rise
    if not isinstance(rise, LastRise) or rise.by == "not_sure":
        return ""
    if rise.by == "clause" and rise.on >= LAW_CHANGED:
        return (
            f" The rise from {long_date(rise.on)} under this clause does not apply, because the "
            "law changed on 1 May 2026."
        )
    day = next_rent_day(rise.on, tenancy.facts.rent_frequency, rise.on + YEAR)
    return f" The next increase can’t take effect before {long_date(day)}." if day else ""
