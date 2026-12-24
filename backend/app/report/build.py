"""Runs the 5 rules on what was read from the clauses, and makes the report."""

from collections import Counter
from collections.abc import Collection, Mapping, Sequence
from dataclasses import replace

from app.evidence.sources import cited
from app.models.agreement import Clause
from app.models.readings import DepositTerms, Reading, RentIncrease, RentPeriod, UpfrontRent
from app.models.report import (
    Counts,
    Finding,
    KeyDate,
    Label,
    NotChecked,
    NumberRow,
    Report,
    RuleName,
    RuleResult,
    Summary,
)
from app.models.status import RuleId
from app.report.key_dates import deposit_protection, rent_rise
from app.report.questions import question
from app.report.verdict import verdict
from app.rules import r1, r2a, r6, r9, r12
from app.rules.common import DoesNotApply, Outcome, Rule, Tenancy

RULES = (r2a.RULE, r9.RULE, r6.RULE, r12.RULE, r1.RULE)
"""In the order of The 5 rules list."""
SEVERITY: tuple[Label, ...] = ("red", "amber", "green")

Result = Outcome | DoesNotApply
Card = tuple[Outcome, tuple[Rule, ...]]


def build_report(
    clauses: Sequence[Clause],
    readings: Sequence[Reading],
    tenancy: Tenancy,
    explanations: Mapping[str, str] | None = None,
    paused: Collection[RuleId] = (),
) -> Report:
    """`explanations` replaces a finding's why, by finding ID. It can't change anything else.

    `paused` rules wait for a changed source to be reviewed, so they only give Check this.
    """
    increases = [r for r in readings if isinstance(r, RentIncrease)]
    deposits = [r for r in readings if isinstance(r, DepositTerms)]

    def held[R: Result](rule: Rule, results: list[R]) -> list[R]:
        return [hold(r) for r in results] if rule.id in paused else results

    r1_results = held(r1.RULE, [r1.check(r, tenancy) for r in increases])
    r6_results = held(r6.RULE, [r6.check(r, tenancy) for r in increases])
    r9_results = held(r9.RULE, [r9.check(deposits, tenancy)] if deposits else [])
    r2a_results = held(
        r2a.RULE, [r2a.check(r, tenancy) for r in readings if isinstance(r, UpfrontRent)]
    )
    r12_results = held(
        r12.RULE, [r12.check(r, tenancy) for r in readings if isinstance(r, RentPeriod)]
    )

    cards: list[Card] = [
        *((o, (r9.RULE,)) for o in r9_results),
        *((o, (r2a.RULE,)) for o in r2a_results if isinstance(o, Outcome)),
        *(card for pair in zip(r1_results, r6_results, strict=True) for card in rise_cards(*pair)),
        *((o, (r12.RULE,)) for o in r12_results),
    ]
    # Most serious first, then R9, R2a, R6, R12, R1.
    order = (r9.RULE, r2a.RULE, r6.RULE, r12.RULE, r1.RULE)
    cards.sort(key=lambda card: (SEVERITY.index(card[0].label), order.index(card[1][0])))

    by_ref = {clause.ref: clause for clause in clauses}
    findings = [
        finding(outcome, rules, by_ref[outcome.clause], tenancy, explanations or {}, paused)
        for outcome, rules in cards
    ]
    read = {reading.clause for reading in readings}
    not_checked = [
        NotChecked(clause=c.ref, topic=c.topic, page=c.page, reason="unsupported")
        for c in clauses
        if c.ref not in read
    ]
    labels = Counter(f.label for f in findings)
    counts = Counts(
        red=labels["red"],
        amber=labels["amber"],
        green=labels["green"],
        not_checked=len(not_checked),
        clauses=len(clauses),
    )
    results: dict[str, Sequence[Result]] = {
        "R1": r1_results,
        "R2a": r2a_results,
        "R6": r6_results,
        "R9": r9_results,
        "R12": r12_results,
    }
    rules = [rule_result(rule, results[rule.id], rule.id in paused) for rule in RULES]
    questions = [f.question for f in findings if f.question]
    return Report(
        findings=findings,
        summary=Summary(
            counts=counts,
            verdict=verdict(counts, rules, tenancy.signed, asks=bool(questions)),
            rules=rules,
            not_checked=not_checked,
            questions=questions,
            key_dates=key_dates(tenancy, has_deposit=bool(deposits)) if findings else [],
        ),
    )


def hold[R: Result](result: R) -> R:
    """A paused rule stops giving Likely not allowed and Looks fine."""
    if isinstance(result, DoesNotApply):
        return result
    if result.label != "green":
        return replace(result, label="amber")
    todo = "Nothing to do yet. We are re-checking this rule."
    return replace(result, label="amber", what_to_do=todo)


def rise_cards(first: Outcome, second: Outcome) -> list[Card]:
    """R1 and R6 share a card unless both look fine. R6 wins a tie."""
    if first.label == second.label == "green":
        return [(second, (r6.RULE,)), (first, (r1.RULE,))]
    if SEVERITY.index(first.label) < SEVERITY.index(second.label):
        return [(first, (r1.RULE, r6.RULE))]
    return [(second, (r6.RULE, r1.RULE))]


def rule_result(rule: Rule, results: Sequence[Result], rechecking: bool) -> RuleResult:
    """The rule's most serious label, or why it doesn't apply."""
    labels: list[Label] = [r.label for r in results if isinstance(r, Outcome)]
    reasons = [r.reason for r in results if isinstance(r, DoesNotApply)]
    return RuleResult(
        id=rule.id,
        name=rule.name,
        rechecking=rechecking,
        label=next((label for label in SEVERITY if label in labels), None),
        reason=None if labels else next(iter(reasons), "no clause found"),
    )


def finding(
    outcome: Outcome,
    rules: tuple[Rule, ...],
    clause: Clause,
    tenancy: Tenancy,
    explanations: Mapping[str, str],
    paused: Collection[RuleId],
) -> Finding:
    finding_id = f"{rules[0].id.lower()}-{clause.ref}"
    return Finding(
        id=finding_id,
        clause=clause.ref,
        page=clause.page,
        boxes=clause.boxes,
        label=outcome.label,
        rules=[
            RuleName(id=rule.id, name=rule.name, rechecking=rule.id in paused) for rule in rules
        ],
        topic=rules[0].topic,
        title=outcome.title,
        summary=outcome.summary,
        quote=clause.text,
        why=explanations.get(finding_id, outcome.why),
        numbers=[NumberRow(label=label, value=value) for label, value in outcome.numbers],
        total=NumberRow(label=outcome.total[0], value=outcome.total[1]) if outcome.total else None,
        source=cited(outcome.cite),
        what_to_do=outcome.what_to_do,
        question=question(outcome, tenancy.signed),
    )


def key_dates(tenancy: Tenancy, has_deposit: bool) -> list[KeyDate]:
    dates = [rent_rise(tenancy)]
    if has_deposit or tenancy.facts.deposit:
        dates.insert(0, deposit_protection(tenancy))
    return [day for day in dates if day]
