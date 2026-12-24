"""What the AI reads from a clause. It holds what the clause says, never a label."""

from datetime import date
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import Field

from app.models.agreement import Money
from app.models.base import Model


class Reading(Model):
    clause: str
    """The clause number, such as 3.5."""
    words: str
    """The exact words in the clause that show it."""


class RentIncrease(Reading):
    """A clause that lets the rent go up (R1 and R6)."""

    topic: Literal["rent_increase"] = "rent_increase"
    legal_route: bool = False
    """It names Form 4A or section 13."""
    own_method: Literal["amount", "formula", "letter", "email", "agreement"] | None = None
    """Its own way of raising the rent. A notice with no form named is None."""
    months_between_rises: int | None = None
    first_rise_after_months: int | None = None
    first_rise_on: date | None = None
    notice_months: int | None = None
    notice_days: int | None = None


class UpfrontRent(Reading):
    """A clause about the first rent payment (R2a)."""

    topic: Literal["upfront_rent"] = "upfront_rent"
    due: Literal["before_signing", "before_start", "from_start"]
    amount: Money | None = None
    months: Annotated[Decimal, Field(gt=0)] | None = None
    """For "2 months' rent" with no amount."""


class DepositTerms(Reading):
    """A clause about the deposit (R9)."""

    topic: Literal["deposit"] = "deposit"
    states_amount: bool = False
    protection: Literal["protected", "later_than_30_days", "not_protected"] | None = None
    """protected: it names an approved scheme, or protection within 30 days."""


class RentPeriod(Reading):
    """A clause that sets how often rent is due (R12)."""

    topic: Literal["rent_period"] = "rent_period"
    months: int | None = None
    days: int | None = None
    first_period_days: int | None = None
    """Only when the first period is a different length."""


AnyReading = Annotated[
    RentIncrease | UpfrontRent | DepositTerms | RentPeriod, Field(discriminator="topic")
]
