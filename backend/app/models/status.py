from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict

RuleId = Literal["R1", "R2a", "R6", "R9", "R12"]


class Status(BaseModel):
    """When the official sources were last checked, and which rules are paused."""

    model_config = ConfigDict(extra="forbid")

    last_checked: date
    paused_rules: list[RuleId]
