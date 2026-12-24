from datetime import date, timedelta
from typing import Any

import pytest
from hypothesis import given
from hypothesis import strategies as st

from app.models.agreement import Clause
from app.models.readings import DepositTerms, Reading, RentIncrease, RentPeriod, UpfrontRent
from app.models.report import Report
from app.report.build import build_report
from app.report.key_dates import deposit_protection, rent_rise
from app.report.questions import TEMPLATES
from app.rules.common import add_months
from tests.helpers import MARCH_2026, TODAY, tenancy

CLAUSES = [
    Clause(ref=ref, topic="Topic", page=1, text=f"Clause {ref}.")
    for ref in ("3.1", "3.2", "3.5", "4.1", "5.2", "5.3")
]
RISE_OK = {"legal_route": True, "months_between_rises": 12, "notice_months": 2}


def readings(
    rise: dict[str, Any] = RISE_OK, due: str = "before_start", months: int = 1
) -> list[Reading]:
    return [
        RentPeriod(clause="3.1", words="monthly", months=months),
        UpfrontRent.model_validate(
            {"clause": "3.2", "words": "On signing", "due": due, "amount": "1200"}
        ),
        RentIncrease(clause="3.5", words="annually by giving notice", **rise),
        DepositTerms(clause="4.1", words="scheme", states_amount=True, protection="protected"),
    ]


def report(read: list[Reading], **facts: Any) -> Report:
    facts = {"deposit": "1300"} | facts
    return build_report(CLAUSES, read, tenancy(**facts))


def test_all_fine():
    made = report(readings(), signed=False)

    assert [f.rules[0].id for f in made.findings] == ["R9", "R2a", "R6", "R12", "R1"]
    assert {f.label for f in made.findings} == {"green"}
    assert made.findings[0].summary == (
        "Your £1,300 deposit is £84.61 less than the limit of £1,384.61."
    )
    assert made.findings[1].title == "Only the first month’s rent is due up front"
    assert made.summary.verdict.key == "fine"
    assert made.summary.verdict.title == "The 5 rules we check look fine"
    assert made.summary.verdict.line == (
        "2 clauses weren’t checked. Not checked does not mean they are fine. "
        "Read them before you sign."
    )
    assert made.summary.questions == []


def test_some_did_not_apply():
    made = report(readings(due="from_start"))

    assert made.summary.verdict.key == "some"
    assert made.summary.verdict.title == "4 rules look fine. 1 didn’t apply to your agreement."
    assert made.summary.rules[0].reason == "no rent due before you move in"
    # The rule read clause 3.2, so it isn't listed as not checked.
    assert [c.clause for c in made.summary.not_checked] == ["5.2", "5.3"]


@pytest.mark.parametrize(
    ("signed", "line"),
    [
        (False, "Ask your landlord about it before you sign."),
        (True, "Ask your landlord about it. Your next steps say what to ask."),
    ],
)
def test_needs_checking(signed: bool, line: str):
    made = report(readings(rise={"months_between_rises": 12}), signed=signed)

    assert made.summary.verdict.key == "warning"
    assert made.summary.verdict.title == "1 thing in this agreement needs checking"
    assert made.summary.verdict.line == line
    assert len(made.findings) == 4


@pytest.mark.parametrize(
    ("signed", "line"),
    [
        (
            False,
            "Raise it with your landlord before you sign. 1 more thing needs checking.",
        ),
        (
            True,
            "This term may no longer apply. You can raise it with your landlord. "
            "1 more thing needs checking.",
        ),
    ],
)
def test_likely_not_allowed(signed: bool, line: str):
    made = report(readings(rise={"months_between_rises": 12}, months=3), signed=signed)

    assert made.summary.verdict.title == "1 thing in this agreement is likely not allowed"
    assert made.summary.verdict.line == line
    assert [f.label for f in made.findings] == ["red", "amber", "green", "green"]


def test_a_paused_rule_that_was_fine_has_nothing_to_ask():
    given = tenancy(deposit="1300", signed=False)
    made = build_report(CLAUSES, readings(), given, paused=["R9"])

    assert made.findings[0].label == "amber"
    assert made.findings[0].what_to_do == "Nothing to do yet. We are re-checking this rule."
    assert made.summary.questions == []
    assert made.summary.verdict.line == (
        "We are re-checking this rule. Look again before you sign."
    )
    assert [rule.id for rule in made.summary.rules if rule.rechecking] == ["R9"]


def test_no_rule_applied():
    made = report([])

    assert made.findings == []
    assert made.summary.verdict.title == "None of the 5 rules applied"
    assert made.summary.verdict.line == (
        "We read all 6 clauses. None is about rent rises, rent in advance, deposits or rent "
        "periods. That does not mean the agreement is fine: the other clauses were not checked."
    )
    assert {rule.reason for rule in made.summary.rules} == {"no clause found"}
    assert made.summary.key_dates == []


def test_a_clause_a_rule_read_is_not_said_to_be_about_something_else():
    made = report([readings()[1]], signing_date=MARCH_2026)

    assert made.summary.rules[0].reason == "signed before 1 May 2026"
    assert made.summary.verdict.key == "none"
    assert "None is about" not in made.summary.verdict.line


def test_the_more_serious_rule_leads_a_shared_card():
    # A formula is R1's to judge; R6 only finds the timing unclear.
    made = report(readings(rise={"own_method": "formula", "months_between_rises": 12}))
    shared = made.findings[0]

    assert shared.label == "red"
    assert [rule.id for rule in shared.rules] == ["R1", "R6"]
    assert [(r.id, r.label) for r in made.summary.rules if r.id in ("R1", "R6")] == [
        ("R6", "amber"),
        ("R1", "red"),
    ]


def test_an_explanation_changes_only_the_why():
    plain = build_report(CLAUSES, readings(), tenancy())
    explained = build_report(CLAUSES, readings(), tenancy(), {"r12-3.1": "New words."})

    [before] = [f for f in plain.findings if f.id == "r12-3.1"]
    [after] = [f for f in explained.findings if f.id == "r12-3.1"]
    assert after == before.model_copy(update={"why": "New words."})


@pytest.mark.parametrize("signed", [False, True])
def test_every_flagged_result_has_a_question(signed: bool):
    rise_words = {"clause": "3.5", "words": "annually"}
    upfront = {"clause": "3.2", "words": "On signing"}
    deposit = {"clause": "4.1", "words": "a deposit", "states_amount": True}
    cases: list[tuple[Reading, dict[str, Any]]] = [
        (RentIncrease.model_validate(rise_words), {}),
        (RentIncrease.model_validate(rise_words | {"own_method": "amount"}), {}),
        (RentIncrease.model_validate(rise_words | {"own_method": "letter"}), {}),
        (UpfrontRent.model_validate(upfront | {"due": "before_start", "amount": "2400"}), {}),
        (UpfrontRent.model_validate(upfront | {"due": "before_signing"}), {}),
        (UpfrontRent.model_validate(upfront | {"due": "before_start"}), {}),
        (DepositTerms.model_validate(deposit), {}),
        (DepositTerms.model_validate(deposit), {"deposit": "1500"}),
        (DepositTerms.model_validate(deposit), {"rent": None}),
        (DepositTerms.model_validate(deposit | {"protection": "not_protected"}), {}),
        (RentPeriod(clause="3.1", words="quarterly", months=3), {}),
        (RentPeriod(clause="3.1", words="as agreed"), {}),
    ]
    for reading, facts in cases:
        made = report([reading], signed=signed, **facts)
        assert len(made.summary.questions) == 1
        assert "{" not in made.summary.questions[0]


def test_no_template_uses_a_banned_word():
    text = " ".join(line for pair in TEMPLATES.values() for line in pair).lower()

    assert not any(word in text for word in ("illegal", "lawyer", "guaranteed", "safe to sign"))


def test_the_example_in_the_spec():
    rise = rent_rise(tenancy(start_date=date(2026, 7, 1)))

    assert rise is not None
    assert (rise.on, rise.form_4a_by) == (date(2027, 7, 1), date(2027, 5, 1))


@pytest.mark.parametrize(
    ("last_rise", "expected"),
    [
        ({"on": date(2026, 2, 1), "by": "notice"}, date(2027, 2, 1)),
        ({"on": date(2026, 2, 1), "by": "clause"}, date(2027, 2, 1)),
        ({"on": date(2026, 9, 1), "by": "notice"}, date(2027, 9, 1)),
        # A rent review clause can't raise the rent from 1 May 2026.
        ({"on": date(2026, 9, 1), "by": "clause"}, None),
        ("not_sure", None),
    ],
)
def test_the_last_rise_moves_the_date(last_rise: Any, expected: date | None):
    rise = rent_rise(tenancy(start_date=date(2025, 1, 1), last_rise=last_rise))

    assert (rise.on if rise else None) == expected


def test_a_date_that_has_passed_becomes_the_next_possible_rent_day():
    rise = rent_rise(tenancy(start_date=date(2020, 3, 1)))

    assert TODAY == date(2026, 12, 23)
    assert rise is not None
    assert (rise.on, rise.form_4a_by) == (date(2027, 3, 1), date(2027, 1, 1))


@pytest.mark.parametrize("missing", [{"start_date": None}, {"rent_frequency": "other"}])
def test_no_rise_date_without_the_facts(missing: dict[str, Any]):
    assert rent_rise(tenancy(**missing)) is None


def test_the_30_days_include_the_day_the_deposit_is_paid():
    paid = date(2026, 6, 10)

    assert deposit_protection(tenancy(deposit_paid_on=paid)).on == date(2026, 7, 9)
    assert deposit_protection(tenancy(signed=False, deposit_paid_on=paid)).on is None


DAYS = st.dates(date(2010, 1, 1), date(2040, 1, 1))
FREQUENCIES = st.sampled_from(["monthly", "four_weekly", "fortnightly", "weekly"])


@given(DAYS, DAYS, FREQUENCIES)
def test_a_rise_is_never_too_early(start: date, today: date, frequency: str):
    rise = rent_rise(tenancy(start_date=start, today=today, rent_frequency=frequency))

    assert rise is not None and rise.on is not None and rise.form_4a_by is not None
    assert rise.on >= start + timedelta(weeks=52)
    assert rise.on >= today
    assert add_months(rise.form_4a_by, 2) <= rise.on


@given(DAYS, st.integers(60, 500), FREQUENCIES)
def test_after_a_passed_date_form_4a_can_still_arrive_in_time(
    start: date, weeks: int, frequency: str
):
    today = start + timedelta(weeks=weeks)
    rise = rent_rise(tenancy(start_date=start, today=today, rent_frequency=frequency))

    assert rise is not None and rise.on is not None and rise.form_4a_by is not None
    assert rise.on >= add_months(today, 2)
    assert rise.form_4a_by >= today
