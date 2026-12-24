"""The report. Code sets every label, verdict, question and date in it."""

from datetime import date
from typing import Literal

from app.models.agreement import Answers, Box, Clause, Facts
from app.models.base import Model
from app.models.status import RuleId

Label = Literal["red", "amber", "green"]


class RuleName(Model):
    id: RuleId
    name: str
    rechecking: bool = False
    """Paused, because its official source changed (FR-F2)."""


class NumberRow(Model):
    label: str
    value: str


class Source(Model):
    level: Literal["Law", "Government guidance"]
    title: str
    link_text: str
    site: str
    url: str
    quote: str
    updated: date | None


class Finding(Model):
    id: str
    clause: str
    page: int
    boxes: list[Box]
    label: Label
    rules: list[RuleName]
    """The rule that set the label comes first. R1 and R6 can share a finding."""
    topic: str
    title: str
    summary: str
    quote: str
    why: str
    numbers: list[NumberRow]
    total: NumberRow | None
    source: Source
    what_to_do: str
    question: str | None


class RuleResult(RuleName):
    """Checked, with a label, or Doesn't apply, with a reason."""

    label: Label | None
    reason: str | None


class NotChecked(Model):
    clause: str
    topic: str
    page: int
    reason: Literal["unsupported", "extraction_failed", "not_enough_information", "out_of_scope"]


class Counts(Model):
    red: int
    amber: int
    green: int
    not_checked: int
    clauses: int


class Verdict(Model):
    key: Literal["critical", "warning", "fine", "some", "none"]
    title: str
    line: str


class KeyDate(Model):
    kind: Literal["deposit_protection", "rent_rise"]
    on: date | None
    """None before signing, or when the renter isn't sure: "Within 30 days of paying it"."""
    form_4a_by: date | None = None


class Summary(Model):
    counts: Counts
    verdict: Verdict
    rules: list[RuleResult]
    not_checked: list[NotChecked]
    questions: list[str]
    key_dates: list[KeyDate]


class Report(Model):
    findings: list[Finding]
    summary: Summary


class Sample(Model):
    clauses: list[Clause]
    answers: Answers
    facts: Facts
    report: Report
