"""Which tenancies Veynce can check. None means in scope."""

from typing import Literal

from app.models.agreement import Answers
from app.models.base import Model

Reason = Literal[
    "lodger",
    "england",
    "council",
    "housing-association",
    "main-home",
    "unclear",
    "agreement-lodger",
    "agreement-england",
    "agreement-landlord",
]
MAX_QUOTED_WORDS = 20


class OutOfScope(Model):
    reason: Reason
    quote: str | None = None
    page: int | None = None


class ScopeSign(Model):
    """Something in the agreement that rules it out. The AI finds it; code picks the reason."""

    kind: Literal[
        "lives_with_landlord",
        "outside_england",
        "council",
        "housing_association",
        "student_halls",
        "regulated_or_protected",
        "not_main_home",
    ]
    words: str
    page: int


# The canvas has no page of its own for the last three, so they open "could not confirm".
FROM_AGREEMENT: dict[str, Reason] = {
    "lives_with_landlord": "agreement-lodger",
    "outside_england": "agreement-england",
    "council": "agreement-landlord",
    "housing_association": "agreement-landlord",
    "student_halls": "unclear",
    "regulated_or_protected": "unclear",
    "not_main_home": "unclear",
}


def check_answers(answers: Answers) -> OutOfScope | None:
    """Runs before upload. A clear No comes before a Not sure."""
    if answers.in_england == "no":
        return OutOfScope(reason="england")
    if answers.landlord == "lives_with_me":
        return OutOfScope(reason="lodger")
    if answers.landlord == "council":
        return OutOfScope(reason="council")
    if answers.landlord == "housing_association":
        return OutOfScope(reason="housing-association")
    if answers.main_home == "no":
        return OutOfScope(reason="main-home")
    if "not_sure" in (answers.in_england, answers.landlord, answers.main_home):
        return OutOfScope(reason="unclear")
    return None


def check_agreement(answers: Answers, signs: list[ScopeSign]) -> OutOfScope | None:
    """Runs again on the server, before any rule, with what the agreement says."""
    if out := check_answers(answers):
        return out
    if not signs:
        return None
    sign = signs[0]
    quote = " ".join(sign.words.split()[:MAX_QUOTED_WORDS])
    return OutOfScope(reason=FROM_AGREEMENT[sign.kind], quote=quote, page=sign.page)
