"""Makes the stored example report with the real rules: uv run python -m app.report.make_sample"""

from datetime import date

from app.api.samples import SAMPLES
from app.models.agreement import Answers, Clause, Facts
from app.models.base import Model
from app.models.readings import AnyReading
from app.models.report import Sample
from app.report.build import build_report
from app.rules.common import Tenancy

INPUT = SAMPLES / "example-agreement.input.json"
OUTPUT = SAMPLES / "example-agreement.json"


class SampleInput(Model):
    """Written by hand. The readings and explanations stand in for the AI."""

    today: date
    clauses: list[Clause]
    answers: Answers
    facts: Facts
    readings: list[AnyReading]
    explanations: dict[str, str]


def make() -> str:
    given = SampleInput.model_validate_json(INPUT.read_bytes())
    tenancy = Tenancy(facts=given.facts, signed=given.answers.signed, today=given.today)
    sample = Sample(
        clauses=given.clauses,
        answers=given.answers,
        facts=given.facts,
        report=build_report(given.clauses, given.readings, tenancy, given.explanations),
    )
    return sample.model_dump_json(indent=2) + "\n"


if __name__ == "__main__":
    OUTPUT.write_text(make(), encoding="utf-8")
