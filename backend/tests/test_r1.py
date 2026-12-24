"""R1's test table in docs/rule-specs.md, one case per row."""

from datetime import date
from typing import Any

import pytest

from app.models.agreement import Clause
from app.models.readings import RentIncrease
from app.report.build import build_report
from app.rules import r1
from tests.helpers import MARCH_2026, tenancy

CLAUSE = Clause(ref="3.5", topic="Rent increase", page=2, text="About the rent.")


def rise(**says: Any) -> RentIncrease:
    return RentIncrease(clause="3.5", words="the rent", **says)


@pytest.mark.parametrize(
    ("says", "label"),
    [
        pytest.param({"own_method": "amount", "months_between_rises": 12}, "red", id="fixed rise"),
        pytest.param(
            {"own_method": "formula", "months_between_rises": 12}, "red", id="index-linked"
        ),
        pytest.param({"months_between_rises": 12}, "amber", id="landlord review"),
        pytest.param({"months_between_rises": 12}, "amber", id="notice, form not named"),
        pytest.param({"own_method": "agreement"}, "red", id="agreement alone"),
        pytest.param({"legal_route": True}, "green", id="legal route only"),
        pytest.param({}, "amber", id="vague wording"),
    ],
)
def test_label(says: dict[str, Any], label: str):
    assert r1.check(rise(**says), tenancy()).label == label


def test_notice_with_no_form_named_shows_on_r6s_card():
    reading = rise(months_between_rises=12)
    report = build_report([CLAUSE], [reading], tenancy())

    [card] = report.findings
    assert card.label == "amber"
    assert [rule.id for rule in card.rules] == ["R6", "R1"]


def test_rise_agreed_before_may_that_starts_after_does_not_apply():
    facts = tenancy(signing_date=MARCH_2026, last_rise={"on": date(2026, 6, 1), "by": "clause"})
    outcome = r1.check(rise(own_method="amount"), facts)

    assert outcome.label == "red"
    assert "The rise from 1 June 2026 under this clause does not apply" in outcome.why


@pytest.mark.parametrize("by", ["notice", "clause"])
def test_last_rise_gives_the_next_possible_date(by: str):
    facts = tenancy(last_rise={"on": date(2026, 2, 1), "by": by})
    outcome = r1.check(rise(own_method="amount"), facts)

    assert outcome.label == "red"
    assert "can’t take effect before 1 February 2027." in outcome.why


def test_no_such_clause():
    report = build_report([CLAUSE], [], tenancy())

    [result] = [rule for rule in report.summary.rules if rule.id == "R1"]
    assert (result.label, result.reason) == (None, "no clause found")
