import httpx
import pytest

from app.api import samples
from app.models.status import Status
from app.report.make_sample import INPUT, OUTPUT, SampleInput, make, stored

pytestmark = pytest.mark.anyio


async def test_the_api_returns_the_full_example_report(client: httpx.AsyncClient):
    response = await client.get("/api/samples/example-agreement")
    summary = response.json()["report"]["summary"]

    assert response.status_code == 200
    assert summary["counts"] == {
        "red": 2,
        "amber": 1,
        "green": 1,
        "not_checked": 13,
        "clauses": 18,
    }
    assert summary["verdict"]["title"] == "2 things in this agreement are likely not allowed"
    assert [d["on"] for d in summary["key_dates"]] == [None, "2028-02-01"]
    assert len(summary["questions"]) == 3


async def test_only_known_samples_are_served(client: httpx.AsyncClient):
    for unknown in ("example-agreement.input", "..%2F..%2FREADME", "nope"):
        assert (await client.get(f"/api/samples/{unknown}")).status_code in (404, 422)


def test_the_stored_report_is_what_the_rules_make():
    assert OUTPUT.read_text(encoding="utf-8") == stored(), (
        "Run: uv run python -m app.report.make_sample"
    )


def test_every_clause_has_its_place_in_the_pdf():
    for clause in make().clauses:
        assert clause.boxes, f"{clause.ref} isn't in the PDF. Run: pnpm make:sample"
        assert {box.page for box in clause.boxes} == {clause.page}


async def test_a_paused_rule_only_says_check_this(
    client: httpx.AsyncClient, monkeypatch: pytest.MonkeyPatch
):
    now = Status.model_validate({"last_checked": "2026-12-23", "paused_rules": ["R9"]})
    monkeypatch.setattr(samples, "get_status", lambda: now)
    report = (await client.get("/api/samples/example-agreement")).json()["report"]

    assert [(f["id"], f["label"]) for f in report["findings"]][:3] == [
        ("r2a-3.2", "red"),
        ("r9-4.1", "amber"),
        ("r6-3.5", "amber"),
    ]
    assert report["findings"][1]["rules"] == [
        {"id": "R9", "name": "Deposit limit", "rechecking": True}
    ]
    assert report["summary"]["counts"]["red"] == 1
    assert len(report["summary"]["questions"]) == 3


def test_the_readings_quote_their_clause():
    given = SampleInput.model_validate_json(INPUT.read_bytes())
    text = {clause.ref: clause.text for clause in given.clauses}

    assert all(reading.words in text[reading.clause] for reading in given.readings)
