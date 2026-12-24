from typing import Literal

from fastapi import APIRouter

from app.api.status import get_status
from app.models.report import Sample
from app.report.make_sample import OUTPUT, make

router = APIRouter()


@router.get("/samples/{id}")
def get_sample(id: Literal["example-agreement"]) -> Sample:
    # The stored report was made with no rule paused.
    if paused := get_status().paused_rules:
        return make(paused)
    return Sample.model_validate_json(OUTPUT.read_bytes())
