import json

import httpx
import pytest

from app.api.status import PAUSED_FILE
from app.config import settings

pytestmark = pytest.mark.anyio


async def test_status_returns_the_paused_file(client: httpx.AsyncClient):
    response = await client.get("/api/status")

    assert response.status_code == 200
    assert response.json() == json.loads(PAUSED_FILE.read_text())


async def test_cors_allows_only_the_frontend(client: httpx.AsyncClient):
    allowed = await client.get("/api/status", headers={"Origin": settings.cors_origin})
    other = await client.get("/api/status", headers={"Origin": "https://example.com"})

    assert allowed.headers["access-control-allow-origin"] == settings.cors_origin
    assert "access-control-allow-origin" not in other.headers
