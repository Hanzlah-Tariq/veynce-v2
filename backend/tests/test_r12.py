"""R12's test table in docs/rule-specs.md, one case per row."""

from datetime import date
from typing import Any

import pytest

from app.models.readings import RentPeriod
from app.rules import r12
from app.rules.common import Outcome
from tests.helpers import tenancy


def check(says: dict[str, Any], **facts: Any) -> Outcome:
    return r12.check(RentPeriod(clause="3.1", words="The rent is", **says), tenancy(**facts))


@pytest.mark.parametrize(
    ("says", "label"),
    [
        pytest.param({"months": 3}, "red", id="quarterly"),
        pytest.param({"months": 6}, "red", id="6-monthly"),
        pytest.param({"months": 1}, "green", id="monthly"),
        pytest.param({"days": 7}, "green", id="weekly"),
        pytest.param({"days": 28}, "green", id="every 4 weeks"),
        pytest.param({"days": 30}, "red", id="every 30 days"),
        pytest.param({"months": 1, "first_period_days": 20}, "green", id="short first period"),
        pytest.param({}, "amber", id="unclear"),
        # Not in the table: section 4A(8) allows a first period of up to 30 days.
        pytest.param({"months": 1, "first_period_days": 30}, "green", id="first period, 30 days"),
        pytest.param({"months": 1, "first_period_days": 31}, "red", id="first period, 31 days"),
    ],
)
def test_label(says: dict[str, Any], label: str):
    assert check(says).label == label


def test_signed_in_2025():
    outcome = check({"months": 3}, signing_date=date(2025, 6, 1))

    assert outcome.label == "red"
    assert "from 1 May 2026" in outcome.why
    assert "from its first day" not in outcome.why


def test_signed_after_the_change():
    assert "from its first day" in check({"months": 3}).why
