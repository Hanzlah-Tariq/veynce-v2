"""One report for each state on the canvas, made with the real rules. The frontend's tests use them.

Make them again after changing a rule: uv run python -m tests.test_report_states
"""

import json
from collections.abc import Mapping
from datetime import date
from decimal import Decimal
from pathlib import Path
from typing import Any

from app.models.agreement import Facts
from app.models.readings import Reading, RentIncrease, UpfrontRent
from app.models.report import Report
from app.models.status import RuleId
from app.report.build import build_report
from app.report.make_sample import INPUT, SampleInput, make
from app.rules.common import Tenancy

STATES = Path(__file__).parents[2] / "frontend/src/features/report/report-states.json"
GIVEN = SampleInput.model_validate_json(INPUT.read_bytes())
SIGNED: dict[str, Any] = {"signing_date": date(2026, 12, 12), "deposit_paid_on": date(2026, 12, 12)}

# The canvas's words for the clauses that follow the rules.
FINE = {
    "3.2": "On signing, the Tenant shall pay £1,200, being the first month’s rent.",
    "3.5": "The Landlord may increase the rent once a year, and not in the first year, by giving "
    "the Tenant at least 2 months’ notice on Form 4A.",
    "4.1": "The Tenant shall pay a deposit of £1,300 (one thousand three hundred pounds) on or "
    "before the signing of this Agreement.",
}
FROM_START = {"3.2": "The first month’s rent is due on the day the tenancy starts."}
FIRST_MONTH = UpfrontRent(clause="3.2", words="£1,200", due="before_start", amount=Decimal(1200))
ON_START_DAY = UpfrontRent(clause="3.2", words="on the day the tenancy starts", due="from_start")
FORM_4A = RentIncrease(
    clause="3.5",
    words="once a year",
    legal_route=True,
    months_between_rises=12,
    first_rise_after_months=12,
    notice_months=2,
)


def report(
    words: Mapping[str, str] | None = None,
    readings: Mapping[str, Reading] | None = None,
    signed: bool = False,
    paused: list[RuleId] | None = None,
    **facts: Any,
) -> Report:
    clauses = [
        clause.model_copy(update={"text": (words or {}).get(clause.ref, clause.text)})
        for clause in make().clauses
    ]
    read = [(readings or {}).get(reading.clause, reading) for reading in GIVEN.readings]
    known = Facts.model_validate(GIVEN.facts.model_dump() | facts)
    tenancy = Tenancy(facts=known, signed=signed, today=GIVEN.today)
    return build_report(clauses, read, tenancy, paused=paused or [])


def none_applied() -> Report:
    tenancy = Tenancy(facts=GIVEN.facts, signed=False, today=GIVEN.today)
    return build_report(make().clauses, [], tenancy)


def with_failures() -> Report:
    """Clauses that couldn't be checked. The real reasons come with /api/extract."""
    made = report()
    reasons = ("extraction_failed", "not_enough_information", "out_of_scope")
    summary = made.summary
    clauses = [
        clause.model_copy(update={"reason": reason})
        for clause, reason in zip(summary.not_checked, reasons, strict=False)
    ]
    checked = summary.model_copy(update={"not_checked": clauses + summary.not_checked[3:]})
    return made.model_copy(update={"summary": checked})


def states() -> dict[str, tuple[bool, Report]]:
    fine = FINE, {"3.2": FIRST_MONTH, "3.5": FORM_4A}
    return {
        "critical": (False, report()),
        "critical-signed": (True, report(signed=True, **SIGNED)),
        "warning": (
            False,
            report(
                {ref: words for ref, words in FINE.items() if ref != "3.5"},
                {"3.2": FIRST_MONTH},
                deposit="1300",
            ),
        ),
        "fine": (False, report(*fine, deposit="1300")),
        "fine-signed": (True, report(*fine, signed=True, deposit="1300", **SIGNED)),
        "some": (
            False,
            report(FINE | FROM_START, {"3.2": ON_START_DAY, "3.5": FORM_4A}, deposit="1300"),
        ),
        "none": (False, none_applied()),
        "guidance": (False, report(paused=["R9"])),
        "guidance-fine": (False, report(*fine, paused=["R9"], deposit="1300")),
        "failures": (False, with_failures()),
    }


def stored() -> str:
    made = {
        name: {"signed": signed, "report": report.model_dump(mode="json")}
        for name, (signed, report) in states().items()
    }
    return json.dumps(made, ensure_ascii=False, indent=2) + "\n"


def test_each_state_is_the_one_it_says():
    verdicts = {name: report.summary.verdict.key for name, (_, report) in states().items()}

    assert verdicts == {
        "critical": "critical",
        "critical-signed": "critical",
        "warning": "warning",
        "fine": "fine",
        "fine-signed": "fine",
        "some": "some",
        "none": "none",
        "guidance": "critical",
        "guidance-fine": "warning",
        "failures": "critical",
    }


def test_the_stored_states_are_what_the_rules_make():
    assert STATES.read_text(encoding="utf-8") == stored(), (
        "Run: uv run python -m tests.test_report_states"
    )


if __name__ == "__main__":
    STATES.write_text(stored(), encoding="utf-8")
