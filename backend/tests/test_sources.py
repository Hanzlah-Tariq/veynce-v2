import hashlib

import pytest

from app.evidence.sources import APPROVED, Cite, cited, load
from app.rules import r1, r2a, r6, r9, r12

SOURCES = sorted(path.stem for path in APPROVED.glob("*.json"))
CITES = [r1.SOURCE, r2a.SOURCE, r2a.BEFORE_SIGNING, r6.SOURCE, r9.LIMIT, r9.PROTECTION, r12.SOURCE]


@pytest.mark.parametrize("source_id", SOURCES)
def test_the_saved_text_matches_its_hash(source_id: str):
    source = load(source_id)
    text = "\n".join(paragraph.text for paragraph in source.paragraphs)

    assert source.id == source_id
    assert hashlib.sha256(text.encode()).hexdigest() == source.sha256


@pytest.mark.parametrize("cite", CITES, ids=lambda cite: f"{cite.source} {cite.paragraph}")
def test_every_quote_is_word_for_word(cite: Cite):
    assert cited(cite).quote


def test_a_quote_that_is_not_in_the_source_is_refused():
    with pytest.raises(ValueError, match="Quote not found"):
        cited(Cite("housing-act-1988-section-4a", "(3)", "", "a period of 31 days"))


def test_only_verified_rules_run():
    assert {rule.RULE.status for rule in (r1, r2a, r6, r9, r12)} == {"verified"}
