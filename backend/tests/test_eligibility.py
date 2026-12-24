import pytest

from app.eligibility.check import OutOfScope, ScopeSign, check_agreement, check_answers
from app.models.agreement import Answers

IN_SCOPE = {"in_england": "yes", "landlord": "private", "main_home": "yes", "signed": False}


def answers(**changed: str) -> Answers:
    return Answers.model_validate(IN_SCOPE | changed)


@pytest.mark.parametrize(
    ("changed", "reason"),
    [
        ({"in_england": "no"}, "england"),
        ({"landlord": "lives_with_me"}, "lodger"),
        ({"landlord": "council"}, "council"),
        ({"landlord": "housing_association"}, "housing-association"),
        ({"main_home": "no"}, "main-home"),
        ({"in_england": "not_sure"}, "unclear"),
        ({"landlord": "not_sure"}, "unclear"),
        ({"main_home": "not_sure"}, "unclear"),
        ({"in_england": "not_sure", "landlord": "lives_with_me"}, "lodger"),
    ],
)
def test_an_answer_can_rule_it_out(changed: dict[str, str], reason: str):
    assert check_answers(answers(**changed)) == OutOfScope.model_validate({"reason": reason})


def test_in_scope():
    assert check_answers(answers()) is None
    assert check_agreement(answers(), []) is None


@pytest.mark.parametrize(
    ("kind", "reason"),
    [
        ("lives_with_landlord", "agreement-lodger"),
        ("outside_england", "agreement-england"),
        ("council", "agreement-landlord"),
        ("housing_association", "agreement-landlord"),
        ("student_halls", "unclear"),
        ("regulated_or_protected", "unclear"),
        ("not_main_home", "unclear"),
    ],
)
def test_the_agreement_can_rule_it_out(kind: str, reason: str):
    sign = ScopeSign.model_validate({"kind": kind, "words": "word " * 30, "page": 2})
    out = check_agreement(answers(), [sign])

    assert out is not None
    assert (out.reason, out.page) == (reason, 2)
    assert out.quote is not None
    assert len(out.quote.split()) == 20
