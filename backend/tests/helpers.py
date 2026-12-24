from datetime import date
from typing import Any

from app.models.agreement import Facts
from app.rules.common import Tenancy

TODAY = date(2026, 12, 23)
JUNE_2026 = date(2026, 6, 10)
MARCH_2026 = date(2026, 3, 10)


def tenancy(
    signed: bool = True, homelessness_let: bool = False, today: date = TODAY, **facts: Any
) -> Tenancy:
    """A signed £1,200-a-month tenancy from 1 July 2026, unless the test says otherwise."""
    known: dict[str, Any] = {
        "signing_date": JUNE_2026,
        "start_date": date(2026, 7, 1),
        "rent": "1200",
        "rent_frequency": "monthly",
        "deposit": "1200",
    }
    return Tenancy(
        facts=Facts.model_validate(known | facts),
        signed=signed,
        today=today,
        homelessness_let=homelessness_let,
    )
