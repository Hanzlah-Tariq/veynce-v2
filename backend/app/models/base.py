from pydantic import BaseModel, ConfigDict


class Model(BaseModel):
    """Unknown fields are rejected, and a value never changes once checked."""

    model_config = ConfigDict(extra="forbid", frozen=True)
