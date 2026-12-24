"""The verdict: one of 5 templates picked from the counts."""

from app.models.report import Counts, RuleResult, Verdict


def one_or_many(n: int, one: str, many: str) -> str:
    return one if n == 1 else many


def verdict(counts: Counts, rules: list[RuleResult], signed: bool, asks: bool = True) -> Verdict:
    """`asks` is False when no finding has a question for the landlord."""
    red, amber = counts.red, counts.amber
    it = one_or_many(red or amber, "it", "them")
    if red:
        title = one_or_many(red, "thing in this agreement is", "things in this agreement are")
        line = (
            f"{one_or_many(red, 'This term', 'These terms')} may no longer apply. You can raise "
            f"{it} with your landlord."
            if signed
            else f"Raise {it} with your landlord before you sign."
        )
        if amber:
            line += f" {amber} more {one_or_many(amber, 'thing needs', 'things need')} checking."
        return Verdict(key="critical", title=f"{red} {title} likely not allowed", line=line)
    if amber:
        title = one_or_many(amber, "thing in this agreement needs", "things in this agreement need")
        if not asks:
            paused = sum(rule.rechecking for rule in rules)
            line = (
                f"We are re-checking {one_or_many(paused, 'this rule', 'these rules')}. "
                f"Look again {'later' if signed else 'before you sign'}."
            )
        elif signed:
            line = f"Ask your landlord about {it}. Your next steps say what to ask."
        else:
            line = f"Ask your landlord about {it} before you sign."
        return Verdict(key="warning", title=f"{amber} {title} checking", line=line)

    applied = sum(rule.label is not None for rule in rules)
    if applied:
        missed = len(rules) - applied
        fine = one_or_many(applied, "rule looks", "rules look")
        return Verdict(
            key="some" if missed else "fine",
            title=f"{applied} {fine} fine. {missed} didn’t apply to your agreement."
            if missed
            else f"The {applied} rules we check look fine",
            line=not_checked_line(counts, signed),
        )
    # A clause that a rule read but didn't apply to is about one of these 4 topics.
    about = (
        " None is about rent rises, rent in advance, deposits or rent periods."
        if counts.not_checked == counts.clauses
        else ""
    )
    return Verdict(
        key="none",
        title=f"None of the {len(rules)} rules applied",
        line=f"We read all {counts.clauses} clauses.{about} That does not mean the agreement is "
        "fine: the other clauses were not checked.",
    )


def not_checked_line(counts: Counts, signed: bool) -> str:
    n = counts.not_checked
    if not n:
        return f"We read all {counts.clauses} clauses."
    line = (
        f"{n} {one_or_many(n, 'clause wasn’t', 'clauses weren’t')} checked. Not checked does not "
        f"mean {one_or_many(n, 'it is', 'they are')} fine."
    )
    return line if signed else f"{line} Read {one_or_many(n, 'it', 'them')} before you sign."
