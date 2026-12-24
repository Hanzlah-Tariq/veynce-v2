"""R2a's test table in docs/rule-specs.md, one case per row."""

from typing import Any

import pytest

from app.models.readings import UpfrontRent
from app.rules import r2a
from app.rules.common import DoesNotApply, Outcome, Tenancy
from tests.helpers import MARCH_2026, tenancy


def check(facts: Tenancy, **says: Any) -> Outcome | DoesNotApply:
    says = {"due": "before_start"} | says
    return r2a.check(UpfrontRent(clause="3.2", words="On signing", **says), facts)


@pytest.mark.parametrize(
    ("facts", "says", "label"),
    [
        pytest.param({}, {"amount": "1200"}, "green", id="one month up front"),
        pytest.param({}, {"amount": "2400"}, "red", id="two months up front"),
        pytest.param(
            {}, {"amount": "1200", "due": "before_signing"}, "red", id="rent before signing"
        ),
        pytest.param({}, {"amount": "7200"}, "red", id="six months up front"),
        pytest.param(
            {"rent": "300", "rent_frequency": "weekly"},
            {"amount": "1200"},
            "green",
            id="weekly, 4 weeks",
        ),
        pytest.param(
            {"rent": "300", "rent_frequency": "weekly"},
            {"amount": "1800"},
            "red",
            id="weekly, 6 weeks",
        ),
        pytest.param(
            {"rent": "600", "rent_frequency": "fortnightly"},
            {"amount": "1200"},
            "green",
            id="fortnightly, 2 periods",
        ),
        pytest.param({"rent_frequency": None}, {"amount": "1200"}, "amber", id="frequency unknown"),
        pytest.param(
            {"rent": "3600", "rent_frequency": "quarterly"},
            {"amount": "3600"},
            "amber",
            id="paid every 3 months",
        ),
        pytest.param({"signing_date": None}, {"amount": "2400"}, "amber", id="no signing date"),
        # Not in the table: the other ways an amount can be missing or written.
        pytest.param({}, {"months": "2"}, "red", id="2 months' rent, no amount"),
        pytest.param({}, {}, "amber", id="amount not given"),
        pytest.param({"rent": None}, {"amount": "1200"}, "amber", id="rent unknown"),
    ],
)
def test_label(facts: dict[str, Any], says: dict[str, Any], label: str):
    outcome = check(tenancy(**facts), **says)

    assert isinstance(outcome, Outcome)
    assert outcome.label == label


def test_signed_before_may():
    outcome = check(tenancy(signing_date=MARCH_2026), amount="2400")

    assert outcome == DoesNotApply("signed before 1 May 2026")


def test_an_unknown_signing_date_is_named():
    outcome = check(tenancy(signing_date=None), amount="2400")

    assert isinstance(outcome, Outcome)
    assert "signing date" in outcome.why


def test_not_signed_yet_uses_today():
    outcome = check(tenancy(signed=False, signing_date=None), amount="2400")

    assert isinstance(outcome, Outcome)
    assert outcome.label == "red"


def test_nothing_before_the_start():
    outcome = check(tenancy(signing_date=None), due="from_start")

    assert outcome == DoesNotApply("no rent due before you move in")


def test_homelessness_let_is_excepted_but_rent_before_signing_is_still_banned():
    let = tenancy(homelessness_let=True)
    banned = check(let, amount="1200", due="before_signing")

    assert check(let, amount="2400") == DoesNotApply("homelessness let")
    assert isinstance(banned, Outcome)
    assert banned.label == "red"
