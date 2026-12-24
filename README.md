# Veynce

A free, open-source web app for private renters in England. Choose your tenancy agreement (PDF) and see which clauses are affected by the Renters' Rights Act, or ask a question in plain English. It gives information, not legal advice.

The app is being built in steps. So far it has every route as an empty page, and an API that reports when the rules were last checked.

## Start it

You need [Docker](https://docs.docker.com/get-started/get-docker/).

```bash
docker compose up
```

This starts three services, and code changes reload on their own:

| Service | Address |
| --- | --- |
| Web app (Vite) | http://localhost:5173 |
| API (FastAPI) | http://localhost:8000/api/status, with its docs at http://localhost:8000/docs |
| Postgres with pgvector | Inside Docker only |

Stop it with `docker compose down`. After changing Python packages, start it with `docker compose up --build`.

## Run the checks

You need [uv](https://docs.astral.sh/uv/), Node 26 and [pnpm](https://pnpm.io/). GitHub Actions runs the same checks on every push.

Backend, from `backend/`:

```bash
uv sync
uv run ruff check .
uv run ruff format --check .
uv run pyright
uv run pytest
```

Frontend, from `frontend/`:

```bash
pnpm install
pnpm lint
pnpm check:api
pnpm typecheck
pnpm test
pnpm build
```

The frontend's API types are generated from the backend. After changing an endpoint or model, run `pnpm gen:api` in `frontend/`.

## Settings

The defaults work for local use.

| Variable | Used by | Default |
| --- | --- | --- |
| `CORS_ORIGIN` | API: the only website allowed to call it | `http://localhost:5173` |
| `VITE_API_URL` | Web app: the API's address | `http://localhost:8000` |

## More

The requirements, design and rule specs are in [docs/](docs/). The licence is in [LICENSE](LICENSE).
