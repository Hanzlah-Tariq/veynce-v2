"""Makes the stored example report with the real rules: uv run python -m app.report.make_sample"""

from collections.abc import Collection
from datetime import date
from pathlib import Path

from pydantic import TypeAdapter

from app.evidence.locate import locate
from app.models.agreement import Answers, Clause, Facts, Page
from app.models.base import Model
from app.models.readings import AnyReading
from app.models.report import Sample
from app.models.status import RuleId
from app.report.build import build_report
from app.rules.common import Tenancy

SAMPLES = Path(__file__).parents[3] / "samples"
INPUT = SAMPLES / "example-agreement.input.json"
PAGES = SAMPLES / "example-agreement.pages.json"
"""What pdf.js reads from the example PDF: `pnpm make:sample` in frontend/."""
OUTPUT = SAMPLES / "example-agreement.json"


class SampleInput(Model):
    """Written by hand. The readings and explanations stand in for the AI."""

    today: date
    clauses: list[Clause]
    answers: Answers
    facts: Facts
    readings: list[AnyReading]
    explanations: dict[str, str]


def make(paused: Collection[RuleId] = ()) -> Sample:
    given = SampleInput.model_validate_json(INPUT.read_bytes())
    pages = TypeAdapter(list[Page]).validate_json(PAGES.read_bytes())
    clauses = [
        clause.model_copy(update={"boxes": locate(f"{clause.ref} {clause.text}", pages)})
        for clause in given.clauses
    ]
    tenancy = Tenancy(facts=given.facts, signed=given.answers.signed, today=given.today)
    return Sample(
        clauses=clauses,
        answers=given.answers,
        facts=given.facts,
        report=build_report(clauses, given.readings, tenancy, given.explanations, paused),
    )


def stored() -> str:
    return make().model_dump_json(indent=2) + "\n"


if __name__ == "__main__":
    OUTPUT.write_text(stored(), encoding="utf-8")
