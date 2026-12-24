"""R6's test table in docs/rule-specs.md, one case per row."""

from datetime import date
from typing import Any

import pytest

from app.models.readings import RentIncrease
from app.rules import r6
from tests.helpers import tenancy

LAWFUL = {"legal_route": True, "months_between_rises": 12, "notice_months": 2}


@pytest.mark.parametrize(
    ("says", "label"),
    [
        pytest.param({"months_between_rises": 6}, "red", id="twice a year"),
        pytest.param({"first_rise_after_months": 6}, "red", id="first year"),
        pytest.param({"notice_months": 1}, "red", id="short notice"),
        pytest.param({"own_method": "letter"}, "red", id="no Form 4A"),
        pytest.param(LAWFUL, "green", id="matches the law"),
        pytest.param(LAWFUL, "green", id="Form 4A served by email"),
        pytest.param({"months_between_rises": 12}, "amber", id="notice, form not named"),
        pytest.param({"own_method": "agreement"}, "red", id="agreement alone"),
        # Not in the table: a rise on a date, and notice in days.
        pytest.param({"first_rise_on": date(2027, 1, 1)}, "red", id="date in the first year"),
        pytest.param(LAWFUL | {"first_rise_on": date(2027, 7, 1)}, "green", id="date after it"),
        pytest.param(LAWFUL | {"notice_months": None, "notice_days": 28}, "red", id="28 days"),
        pytest.param(LAWFUL | {"notice_months": None, "notice_days": 60}, "amber", id="60 days"),
        pytest.param(LAWFUL | {"notice_months": None, "notice_days": 62}, "green", id="62 days"),
    ],
)
def test_label(says: dict[str, Any], label: str):
    reading = RentIncrease(clause="3.5", words="the rent", **says)

    assert r6.check(reading, tenancy()).label == label


def test_a_date_with_no_known_start_names_the_missing_fact():
    reading = RentIncrease(clause="3.5", words="on 1 January", first_rise_on=date(2027, 1, 1))
    outcome = r6.check(reading, tenancy(start_date=None))

    assert outcome.label == "amber"
    assert "start date" in outcome.summary
