"""R12: rent periods must be monthly, or 28 days or shorter."""

from app.evidence.sources import Cite
from app.models.readings import RentPeriod
from app.rules.common import LAW_CHANGED, NOTHING, Outcome, Rule, Tenancy

RULE = Rule(
    id="R12",
    name="Rent period",
    topic="Rent period",
    effective_from=LAW_CHANGED,
    status="verified",
    facts=("signing_date",),
)
SOURCE = Cite("housing-act-1988-section-4a", "(3)", "Housing Act 1988, section 4A")
LIMIT_LINE = "Rent periods must be monthly, or 28 days or shorter."


def check(reading: RentPeriod, tenancy: Tenancy) -> Outcome:
    months, days, first = reading.months, reading.days, reading.first_period_days
    if months is None and days is None:
        return Outcome(
            label="amber",
            case="r12_unclear",
            clause=reading.clause,
            title="Rent period is unclear",
            summary="It does not say how often rent is due.",
            why=f"{LIMIT_LINE} This clause does not say how often rent is due, so we can’t check "
            "it.",
            what_to_do="Ask your landlord to confirm how often rent is due.",
            cite=SOURCE,
        )
    allowed = months == 1 or (days is not None and days <= 28)
    if allowed and (first is None or first <= (30 if months == 1 else 28)):
        how_often, name = named(months, days)
        return Outcome(
            label="green",
            case="r12_ok",
            clause=reading.clause,
            title=f"Rent is paid {how_often}",
            summary=f"{name} meets the rent period rule.",
            why=f"Rent can be due for a month at most. {name} meets this rule.",
            what_to_do=NOTHING,
            cite=SOURCE,
        )
    period = (
        f"the first rent period {first} days long"
        if allowed
        else f"rent due every {months} months"
        if months
        else f"rent due every {days} days"
    )
    return Outcome(
        label="red",
        case="r12_too_long",
        clause=reading.clause,
        title="Rent period is too long",
        summary=f"It makes {period}. {LIMIT_LINE}",
        why="Rent periods must be monthly or 28 days or shorter, so this one has no effect. Your "
        f"tenancy runs month to month{runs_from(tenancy)}, with rent due on the first day of each "
        "monthly period. The monthly amount is set by a formula in the Act.",
        what_to_do="Ask your landlord to confirm the rent is now monthly, and how much it is each "
        "month."
        if tenancy.signed
        else "Ask your landlord to change the rent to monthly before you sign.",
        cite=SOURCE,
        values={"period": period},
    )


def runs_from(tenancy: Tenancy) -> str:
    if tenancy.signing_date is None:
        return ""
    if tenancy.signed_before_change:
        return " from 1 May 2026, or from the day after the rent period running on that date ended"
    return " from its first day"


def named(months: int | None, days: int | None) -> tuple[str, str]:
    if months == 1:
        return "monthly", "Monthly rent"
    if days == 7:
        return "weekly", "Weekly rent"
    every = f"every {days // 7} weeks" if days and days % 7 == 0 else f"every {days} days"
    return every, f"Rent {every}"
