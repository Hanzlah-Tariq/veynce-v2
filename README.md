# Veynce

A free, open-source web app for private renters in England. Choose your tenancy agreement (PDF) and see which clauses are affected by the Renters' Rights Act, or ask a question in plain English. It gives information, not legal advice.

The app is being built in steps. So far it has the Home screen, the PDF viewer and the full report with its print view, shown with an example agreement at http://localhost:5173/example, plus an API with the 5 rules. The questions, the upload and Ask are still empty, and no AI is connected yet.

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
pnpm exec playwright install chromium
pnpm e2e
```

`pnpm e2e` opens every screen in a real browser, in light and dark, at 1440, 768 and 390 px, and checks accessibility with axe. The browser needs installing only once.

The frontend's API types are generated from the backend. After changing an endpoint or model, run `pnpm gen:api` in `frontend/`.

## The design

The design tokens are in `frontend/src/theme/`, and the shared parts are in `frontend/src/ui/`. While the app runs, http://localhost:5173/states.html shows every shared part in every state. Add `?dark` for dark mode. This page is not part of the built app.

The report's other states open with `?state=`, for example http://localhost:5173/report?state=fine. The names are `critical`, `critical-signed`, `warning`, `fine`, `fine-signed`, `some`, `none`, `guidance`, `guidance-fine`, `failures`, `stale` and `reloaded`. The real rules make them, and they are not part of the built app either. After changing a rule, remake them from `backend/`:

```bash
uv run python -m tests.test_report_states
```

The contact address for "Contact" and "Email us" is set in `frontend/src/features/layout/contact.ts`. It is empty for now, so the email opens with no recipient.

## The rules and the example report

Each rule is one file in `backend/app/rules/`, and its test cases come from [the rule specs](docs/rule-specs.md). The official paragraphs they cite are in `sources/approved/`, under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

`samples/example-agreement.input.json` holds the example agreement. After changing its clauses, make its PDF again from `frontend/`. This also saves where each word is, in `samples/example-agreement.pages.json`:

```bash
pnpm make:sample
```

The rules turn both into `samples/example-agreement.json`, which the API serves at http://localhost:8000/api/samples/example-agreement. After changing a rule or the example, remake it from `backend/`:

```bash
uv run python -m app.report.make_sample
```

## Settings

The defaults work for local use.

| Variable | Used by | Default |
| --- | --- | --- |
| `CORS_ORIGIN` | API: the only website allowed to call it | `http://localhost:5173` |
| `VITE_API_URL` | Web app: the API's address | `http://localhost:8000` |

## More

The requirements, design and rule specs are in [docs/](docs/). The licence is in [LICENSE](LICENSE).
