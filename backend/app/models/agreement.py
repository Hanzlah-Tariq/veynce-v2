"""What the renter told us, and the clauses of the agreement."""

from datetime import date
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import Field

from app.models.base import Model

Money = Annotated[Decimal, Field(ge=0, max_digits=9, decimal_places=2)]
YesNoNotSure = Literal["yes", "no", "not_sure"]
Frequency = Literal[
    "monthly", "four_weekly", "fortnightly", "weekly", "quarterly", "yearly", "other"
]


class Answers(Model):
    """The 4 eligibility answers."""

    in_england: YesNoNotSure
    landlord: Literal["private", "council", "housing_association", "lives_with_me", "not_sure"]
    main_home: YesNoNotSure
    signed: bool


class LastRise(Model):
    on: date
    by: Literal["notice", "clause", "not_sure"]
    """notice: Form 4 or Form 4A. clause: a rent review clause."""


class Facts(Model):
    """The confirmed facts. None means the renter chose "Not sure"."""

    signing_date: date | None = None
    start_date: date | None = None
    rent: Annotated[Money, Field(gt=0)] | None = None
    rent_frequency: Frequency | None = None
    deposit: Money | None = None
    deposit_paid_on: date | None = None
    last_rise: LastRise | Literal["none", "not_sure"] = "none"


class Box(Model):
    """A piece of text on a page, as fractions of the rotated page from its top left (FR-C5)."""

    page: int
    x: float
    y: float
    width: float
    height: float
    start: int
    end: int
    """The part of the page's text it covers."""


class Page(Model):
    """What pdf.js reads from one page in the browser. Pages are numbered from 1."""

    number: int
    width: float
    height: float
    rotation: int
    text: str
    boxes: list[Box]


class Clause(Model):
    ref: str
    topic: str
    page: int
    text: str
    boxes: list[Box] = []
    """One for each line, on each page it runs over."""
