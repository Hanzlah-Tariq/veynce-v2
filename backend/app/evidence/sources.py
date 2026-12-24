"""The approved official paragraphs, and the quotes the rules pin to them."""

from dataclasses import dataclass
from datetime import date
from functools import cache
from pathlib import Path
from typing import Literal

from app.models.base import Model
from app.models.report import Source

APPROVED = Path(__file__).parents[3] / "sources" / "approved"


class Paragraph(Model):
    id: str
    text: str


class ApprovedSource(Model):
    id: str
    title: str
    url: str
    site: Literal["legislation.gov.uk", "GOV.UK"]
    level: Literal["primary_legislation", "regulations", "statutory_guidance", "guidance"]
    updated: date | None
    fetched: date
    sha256: str
    paragraphs: list[Paragraph]


@dataclass(frozen=True)
class Cite:
    source: str
    paragraph: str
    link_text: str
    quote: str | None = None
    """Part of the paragraph. None quotes all of it."""


@cache
def load(source_id: str) -> ApprovedSource:
    return ApprovedSource.model_validate_json((APPROVED / f"{source_id}.json").read_bytes())


def cited(cite: Cite) -> Source:
    """The source a finding shows. Raises if the quote isn't word for word in the paragraph."""
    source = load(cite.source)
    text = next(p.text for p in source.paragraphs if p.id == cite.paragraph)
    quote = cite.quote or text
    if quote not in text:
        raise ValueError(f"Quote not found in {cite.source} {cite.paragraph}")
    law = source.level in ("primary_legislation", "regulations")
    return Source(
        level="Law" if law else "Government guidance",
        title=source.title,
        link_text=cite.link_text,
        site=source.site,
        url=source.url,
        quote=quote if starts_sentence(text, quote) else f"…{quote}",
        updated=source.updated,
    )


def starts_sentence(text: str, quote: str) -> bool:
    before = text[: text.index(quote)].rstrip()
    return not before or before[-1] in ".?!"
