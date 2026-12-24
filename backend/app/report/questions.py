"""One landlord question for each flagged result, from a template: (before signing, signed)."""

from app.rules.common import Outcome

CONFIRM_FORM_4A = "Can you confirm any rise will use Form 4A, with at least 2 months’ notice?"
SAYS = "Clause {clause} says the rent may go up “{words}”. "

R9_OVER = (
    "Clause {clause} asks for a {deposit} deposit. With rent of {rent}, the most a deposit can be "
    "is {limit} ({weeks} weeks’ rent). "
)
R2A_OVER = "Clause {clause} asks for {asked} before the tenancy starts. "

TEMPLATES: dict[str, tuple[str, str]] = {
    "r9_over": (
        R9_OVER + "Can you lower it to {limit} or less?",
        R9_OVER + "Can you return the {extra} over the limit?",
    ),
    "r9_not_protected": (
        "Clause {clause} {problem}. Can you change it to say you will protect the deposit in an "
        "approved scheme within 30 days?",
        "Clause {clause} {problem}. Which approved scheme is my deposit in, and can you send me "
        "the scheme’s details?",
    ),
    "r9_silent": (
        "The agreement doesn’t say how my deposit will be protected. Which approved scheme will "
        "you use, and will I get the details within 30 days?",
        "The agreement doesn’t say how my deposit is protected. Which approved scheme is it in, "
        "and can you send me the scheme’s details?",
    ),
    "r9_unknown": (
        "I want to check the deposit against the legal limit. Can you confirm {missing}?",
        "I want to check the deposit against the legal limit. Can you confirm {missing}?",
    ),
    "r2a_over": (
        R2A_OVER + "Can we change this to {limit_name} ({limit}) only?",
        R2A_OVER + "The limit is {limit_name} ({limit}). Can you return anything I paid above "
        "that?",
    ),
    "r2a_before_signing": (
        "Clause {clause} asks for rent before the agreement is signed. Can we change this so no "
        "rent is due until I have signed?",
        "Clause {clause} asks for rent before the agreement is signed. Can you return any rent I "
        "paid before I signed?",
    ),
    "r2a_unknown": (
        "Clause {clause} asks for rent before the tenancy starts. Can you confirm {missing}?",
        "Clause {clause} asks for rent before the tenancy starts. Can you confirm {missing}?",
    ),
    "r6_unclear": (SAYS + CONFIRM_FORM_4A, SAYS + CONFIRM_FORM_4A),
    "r6_breaks_rules": (
        SAYS + "Can we change this so any rise uses Form 4A, once a year, with at least 2 months’ "
        "notice?",
        SAYS + CONFIRM_FORM_4A,
    ),
    "r1_unclear": (SAYS + CONFIRM_FORM_4A, SAYS + CONFIRM_FORM_4A),
    "r1_own_method": (
        SAYS + "Can we take this out, or change it so any rise uses Form 4A with at least 2 "
        "months’ notice?",
        SAYS + CONFIRM_FORM_4A,
    ),
    "r12_too_long": (
        "Clause {clause} makes {period}. Can we change this to monthly rent?",
        "Clause {clause} makes {period}. Can you confirm the rent is now monthly, and how much it "
        "is each month?",
    ),
    "r12_unclear": (
        "Clause {clause} doesn’t say how often rent is due. Can you confirm it is monthly?",
        "Clause {clause} doesn’t say how often rent is due. Can you confirm it is monthly?",
    ),
}


def question(outcome: Outcome, signed: bool) -> str | None:
    if outcome.case.endswith("_ok"):  # also when its rule is paused and it shows Check this
        return None
    return TEMPLATES[outcome.case][signed].format(clause=outcome.clause, **outcome.values)
