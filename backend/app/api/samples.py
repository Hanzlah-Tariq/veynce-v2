from pathlib import Path
from typing import Literal

from fastapi import APIRouter

from app.models.report import Sample

SAMPLES = Path(__file__).parents[3] / "samples"

router = APIRouter()


@router.get("/samples/{id}")
def get_sample(id: Literal["example-agreement"]) -> Sample:
    return Sample.model_validate_json((SAMPLES / f"{id}.json").read_bytes())
