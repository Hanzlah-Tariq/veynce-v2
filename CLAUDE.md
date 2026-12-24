# Veynce: tenancy agreement checker

A free, open-source web app for private renters in England. A renter chooses their tenancy agreement (PDF) and sees which clauses are affected by the Renters' Rights Act, or asks a question in plain English. It gives information, not legal advice.

## Source of truth

The 5 documents in `docs/` and the navy design canvas are the only source of truth. Before each step, open the ones that step lists.

| Document | Use it for |
|---|---|
| SRS: `docs/srs.md` | What the app must do, privacy, tech stack, what is out of scope |
| High-level design: `docs/high-level-design.md` | Folders, routes, API endpoints, stream events, error codes, deployment |
| Rule specs: `docs/rule-specs.md` | The 5 rules: decision steps, messages, tests, official sources |
| Design spec: `docs/design-spec.md` | Design tokens, how every state looks, wording, accessibility, logo |
| UI document: `docs/ui-document.md` | Components with their props and states, stores, data flow, wireframes |
| Canvas: [navy design canvas](https://claude.ai/artifact/HG7Jj7DGr6VxDRUjkys1RP) | Every screen in light and dark at 1440, 768 and 390 px, and the States page |

- Don't invent rules, screens, states, colours, wording, libraries or folders.
- Screens, states and wording follow the canvas. Routes and endpoints follow the high-level design. Rule decisions follow the rule specs.
- If something is missing, or two documents disagree, stop and ask me.
- Read only the sections a step needs from `docs/`. If a document links to another one, use its copy in `docs/`.
- Open the canvas with the Artifact tool. If a file is missing or the canvas doesn't open, stop and tell me. Never guess what it says.

## How we work

1. Do one step at a time, in order.
2. Before writing code, read the documents the step lists and show me a short plan.
3. When everything under "Done when" is true, stop and show me. Start the next step only when I say so.
4. Tick the step in this file when I agree.
5. Never run `git commit` or `git push`. When you finish your work, tell me. I make the commits and push the code myself.

## Stack

- **Frontend:** React, TypeScript, Vite, TanStack Router and Query, Zustand, Tailwind CSS v4, Base UI, pdfjs-dist. Package manager: **pnpm only**.
- **Backend:** Python 3.12+ with uv, FastAPI, Uvicorn, Pydantic v2.
- **Database:** Postgres with pgvector, psycopg 3 and plain SQL migrations.
- **Local run:** Docker Compose starts the API, Postgres and the Vite dev server with one command.
- **Checks:** Biome, Vitest, Testing Library, MSW, Playwright with axe (frontend). ruff, pyright, pytest, Hypothesis, respx (backend).

The full lists are in the SRS (Tech stack) and the high-level design (Components and Python libraries). Add a library only when the current step needs it, and only from those lists. Don't use anything the SRS lists as "Removed".

## Commands

| Task | Run in | Command |
|---|---|---|
| Start everything | repo root | `docker compose up` (add `--build` after changing Python packages) |
| Stop everything | repo root | `docker compose down` |
| Install packages | `backend/` | `uv sync` |
| Lint and format check | `backend/` | `uv run ruff check . && uv run ruff format --check .` |
| Fix lint and format | `backend/` | `uv run ruff check --fix . && uv run ruff format .` |
| Types | `backend/` | `uv run pyright` |
| Tests | `backend/` | `uv run pytest` |
| Remake the example report | `backend/` | `uv run python -m app.report.make_sample` (after changing a rule or the example) |
| Remake the report states for the tests | `backend/` | `uv run python -m tests.test_report_states` (after changing a rule or the example) |
| Install packages | `frontend/` | `pnpm install` |
| Lint and format check | `frontend/` | `pnpm lint` |
| Fix lint and format | `frontend/` | `pnpm format` |
| Types | `frontend/` | `pnpm typecheck` |
| Tests | `frontend/` | `pnpm test` |
| Browser and accessibility tests | `frontend/` | `pnpm e2e` (once before: `pnpm exec playwright install chromium`) |
| Build | `frontend/` | `pnpm build` |
| Remake the example PDF | `frontend/` | `pnpm make:sample` (after changing the example's clauses, before remaking the example report) |
| Generate the API types | `frontend/` | `pnpm gen:api` (after any endpoint or model change) |
| Check the API types are current | `frontend/` | `pnpm check:api` |

## Folders

```text
README.md                 what the app does and how to start it
.gitignore                keeps packages, build output and secrets out of git
docker-compose.yml        API, Postgres and the Vite dev server
docs/                     the 5 documents (Markdown)
frontend/                 React app
  src/routes/             home, start, check, report, ask, example, not found
  src/features/           layout, home, questions, upload, checking, pdf, report, next-steps, ask
  src/ui/                 shared parts (Base UI styled with Tailwind)
  src/theme/              tokens (light and dark), fonts, print styles
  src/stores/             Zustand stores: check, ask, ui
  src/api/                generated types and client
  public/                 logo, icons, samples/example-agreement.pdf
backend/                  FastAPI app
  app/main.py             app, CORS, rate limits
  app/api/                extract, audit, ask, status, samples
  app/models/             Pydantic request and response models
  app/eligibility/        scope checks
  app/rules/              one module per rule
  app/report/             verdict, landlord questions, key dates
  app/redaction/          hides personal details before any AI call
  app/ai/                 provider client, prompts, output schemas
  app/evidence/           quote check, citations
  app/retrieval/          keyword and vector search, rerank
  app/db/                 connection, SQL migrations
  tests/                  pytest and Hypothesis
  evals/                  labelled agreements and questions
samples/                  example agreement: clauses, facts and stored report (JSON)
sources/                  approved/ official paragraphs (JSON), paused.json
scripts/                  check_sources.py, index_sources.py
.github/workflows/        tests, evals, daily source check
```

- A part used by one screen stays in that feature's folder. A shared part goes in `src/ui/`.
- One rule is one module in `app/rules/` and one test file.
- Frontend types are generated from FastAPI's OpenAPI schema. Never write them by hand.

## Rules that always hold

- Code sets every label, verdict, landlord question and key date. The AI only finds clauses and facts, explains results, and answers from official sources.
- The PDF never leaves the browser. Only its text, page sizes and boxes, and the renter's answers, go to the API.
- The server stores nothing about a renter. Logs hold IDs, timings and error types only.
- Personal details are removed before any AI or embedding call. If that fails, nothing is sent.
- Every quote is checked word for word against its source before it shows.
- A clause outside the rules is "Not checked", never "fine".
- Clause text and AI text show as plain text, never as HTML.
- Use the token names from the design spec. No component holds its own colour value.
- When you build a screen, build all its states, in light and dark, at 1440, 768 and 390 px. Some states are options in a screen's Tweaks panel on the canvas, not separate frames.
- Never write "illegal", "lawyer", "guaranteed" or "safe to sign" in the app.

## Steps

### [x] Step 1: Skeleton

Read: SRS (Tech stack). High-level design (Components and Python libraries; Screens and routes; Project structure; API endpoints and shared types; Deployment).

- Create the folders above. Set up `frontend/` with pnpm and `backend/` with uv.
- Create the `.gitignore` yourself. It must cover `node_modules`, `.venv`, build output and `.env` files and also other files or folders that must have to go inside this.
- Write a short `README.md`: what the app does, how to start it and how to run the checks, docker-compose etc. Update it when a later step changes any of these.
- Run the API, Postgres and the Vite dev server with Docker Compose.
- Add every route as an empty page, and GET /api/status on the API.
- Generate the frontend types from the OpenAPI schema.
- Add lint, type and test checks on both sides, and run them on every push in GitHub Actions.
- Write the start, test and lint commands into this file.

**Done when:** one command starts everything, the frontend shows the reply from /api/status, and all checks pass.

### [x] Step 2: The real law

Read: Rule specs (How each spec works; R1; R2a; R6; R9; R12; Sources). SRS (B. Rule engine; Legal sources and rule table; Labels and statuses). High-level design (Who builds what on the report).

- Build the 5 rules in plain Python. No AI in this step: the tests pass in what the AI will later read from a clause.
- Turn every row of the 5 rules' test tables into a pytest case.
- Save the official paragraphs the rules cite in `sources/approved/`.
- Build the eligibility check, verdict, landlord questions and key dates.
- Write the example agreement's clauses and facts from the canvas, make its report with this engine, and serve it from GET /api/samples/{id}.

**Done when:** every test from the rule specs passes, and the API returns the full example report.

### [x] Step 3: Design tokens and shared UI

Read: Design spec (Design tokens; Components and states; Accessibility checklist; Logo; Header, footer and disclaimer). UI document (App shell; Shared UI parts; Home; Other routes). Canvas (States page; 01; 15; 16).

- Put every token in `src/theme/` with the same names as the canvas, and self-host the fonts.
- Build the shared parts in `src/ui/` with every state on the States page.
- Build the app shell, Home, Report a problem and Page not found.

**Done when:** they match the canvas in both modes at all 3 sizes, and the accessibility checks pass.

### [ ] Step 4: PDF viewer and report

Read: SRS (C. Document evidence; E. Evidence and report; I. Screens and report). UI document (PDF; Report; Next steps; The report). Canvas (08 to 12 and their problem states; Print view).

- Build the pdf.js reader and the highlight layer, with the coordinate system in FR-C5.
- Make the example agreement PDF from the clauses in step 2.
- Build screens 8 to 12 and the print view with the example report from step 2.

**Done when:** /example shows the full report made by the real rules, each highlight lands on the right clause, and every report state on the canvas is built.

### [ ] Step 5: The renter's own check

Read: SRS (A. Facts and eligibility; D. AI interpretation; E. Evidence and report; G. Personal data redaction; Privacy). High-level design (State; API endpoints and shared types; Data, request flows and human review; Security and privacy). UI document (Questions; Upload; Checking; Data flow; User flow; Settled questions). Canvas (02 to 07 and their problem states).

Ask me first: which AI provider, and the daily budget. The SRS leaves both open.

- First build screens 2 to 7 and the stores with mocked API replies (MSW).
- Then build redaction, /api/extract, the /api/audit stream and the quote check.
- Connect the report from step 4 to the real findings.

**Done when:** a test agreement goes from question 1 to a finished report, no personal detail reaches the AI in the redaction tests, and every error, offline and reload state works.

### [ ] Step 6: Ask a question (RAG)

Read: SRS (F. Keeping rules current; H. Ask a question). High-level design (Data, request flows and human review). UI document (Ask; Ask a question). Canvas (13 and 14 and their states).

Ask me first: which embedding model and reranker. The SRS leaves both open.

- Load the approved paragraphs into Postgres with pgvector.
- Build keyword and vector search, reranking, and the /api/ask stream with checked citations.
- Build screens 13 and 14.
- Add the daily source check and its GitHub Action.

**Done when:** answers stream in, citations show only after every quote is checked, and a question with no official answer gets the "can't find" reply.

## After step 6

Do the evaluation and controlled release in the SRS (Build plan and out of scope, step 7). Rules R2b, R4 and R10, and everything the SRS lists as out of scope, wait until I ask.
