"""R9's test table in docs/rule-specs.md, one case per row."""

from decimal import Decimal
from typing import Any

import pytest
from hypothesis import given
from hypothesis import strategies as st

from app.models.readings import DepositTerms
from app.rules import r9
from app.rules.common import Outcome
from tests.helpers import tenancy


def check(protection: str | None = "protected", **facts: Any) -> Outcome:
    amount = DepositTerms(clause="4.1", words="a deposit", states_amount=True)
    says = {"clause": "4.2", "words": "the deposit", "protection": protection}
    return r9.check([amount, DepositTerms.model_validate(says)], tenancy(**facts))


@pytest.mark.parametrize(
    ("facts", "protection", "label"),
    [
        pytest.param({"deposit": "1384"}, "protected", "green", id="within cap, monthly"),
        pytest.param({"deposit": "1500"}, "protected", "red", id="over cap, monthly"),
        pytest.param({"rent": "5000", "deposit": "6900"}, "protected", "green", id="high rent"),
        pytest.param(
            {"rent": "300", "rent_frequency": "weekly", "deposit": "1500"},
            "protected",
            "green",
            id="weekly, at the cap",
        ),
        pytest.param(
            {"rent": "300", "rent_frequency": "weekly", "deposit": "1501"},
            "protected",
            "red",
            id="weekly, a pound over",
        ),
        pytest.param({}, None, "amber", id="landlord will hold the deposit"),
        pytest.param({}, None, "amber", id="silent on protection"),
        pytest.param({"deposit": None}, "protected", "amber", id="unknown amount"),
        # Not in the table: decision 3, and the other facts decision 1 needs.
        pytest.param({}, "not_protected", "red", id="says it won't be protected"),
        pytest.param({}, "later_than_30_days", "red", id="more than 30 days"),
        pytest.param({"rent": None}, "protected", "amber", id="rent unknown"),
        pytest.param({"rent_frequency": "other"}, "protected", "amber", id="frequency unknown"),
    ],
)
def test_label(facts: dict[str, Any], protection: str | None, label: str):
    assert check(protection, **facts).label == label


def test_the_extra_is_worked_out_to_the_penny():
    outcome = check(deposit="1500")

    assert outcome.total == ("Over the limit", "£115.39")
    assert "£1,384.61" in outcome.why


@pytest.mark.parametrize(
    ("rent", "periods", "cap"),
    [("1200", 12, "1384.61"), ("5000", 12, "6923.07"), ("300", 52, "1500.00")],
)
def test_caps_in_the_spec(rent: str, periods: int, cap: str):
    assert r9.cap(Decimal(rent) * periods) == Decimal(cap)


def test_six_weeks_starts_at_exactly_50_000():
    assert r9.weeks_allowed(Decimal("49999.99")) == 5
    assert r9.weeks_allowed(Decimal("50000")) == 6


@pytest.mark.parametrize("missing", ["rent", "rent_frequency", "deposit"])
def test_a_missing_fact_is_named(missing: str):
    names = {
        "rent": "the rent",
        "rent_frequency": "how often the rent is paid",
        "deposit": "the deposit amount",
    }
    assert f"We don’t know {names[missing]}," in check(**{missing: None}).summary


@given(st.decimals(min_value=1, max_value=5_000_000, places=2))
def test_the_cap_never_rounds_up(yearly: Decimal):
    exact = yearly * r9.weeks_allowed(yearly) / 52

    assert exact - Decimal("0.01") < r9.cap(yearly) <= exact
