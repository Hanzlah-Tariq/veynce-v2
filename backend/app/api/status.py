from pathlib import Path

from fastapi import APIRouter

from app.models.status import Status

PAUSED_FILE = Path(__file__).parents[3] / "sources" / "paused.json"

router = APIRouter()


@router.get("/status")
def get_status() -> Status:
    return Status.model_validate_json(PAUSED_FILE.read_text())
