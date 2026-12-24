"""Finds words from the agreement in the text of its PDF, and where they are on the page."""

import re
from collections.abc import Sequence

from app.models.agreement import Box, Page


def locate(words: str, pages: Sequence[Page]) -> list[Box]:
    """One box for each line the words cover. Empty unless they are there once, word for word.

    ponytail: a footer or a hyphen in the middle of the words stops the match. Read past them if
    real agreements need it.
    """
    pattern = r"\s+".join(re.escape(word) for word in words.split())
    text = "\n".join(page.text for page in pages)
    matches = list(re.finditer(pattern, text)) if pattern else []
    if len(matches) != 1:
        return []

    lines: list[Box] = []
    before = 0
    for page in pages:
        start, end = matches[0].start() - before, matches[0].end() - before
        for box in page.boxes:
            if box.end <= start or box.start >= end:
                continue
            if lines and same_line(lines[-1], box):
                lines[-1] = joined(lines[-1], box)
            else:
                lines.append(box)
        before += len(page.text) + 1
    return lines


def same_line(a: Box, b: Box) -> bool:
    shared = min(a.y + a.height, b.y + b.height) - max(a.y, b.y)
    return a.page == b.page and shared > min(a.height, b.height) / 2


def joined(a: Box, b: Box) -> Box:
    x, y = min(a.x, b.x), min(a.y, b.y)
    return Box(
        page=a.page,
        x=x,
        y=y,
        width=round(max(a.x + a.width, b.x + b.width) - x, 5),
        height=round(max(a.y + a.height, b.y + b.height) - y, 5),
        start=min(a.start, b.start),
        end=max(a.end, b.end),
    )
