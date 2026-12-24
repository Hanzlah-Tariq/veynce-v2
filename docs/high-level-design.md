# Tenancy agreement checker – high-level design

Dec 23, 2026 · @hanzlah

## Overview

This is the high-level design for the [SRS](https://claude.ai/artifact/CVYPrD3Rd4x5kksmSRwQ5k): a React UI on Vercel and a Python (FastAPI) API on Railway. It covers two features, the agreement check and Ask a question, and the daily source check that keeps both current.

**Agreement check:** the browser reads the PDF, the API hides personal details, the AI finds clauses and facts, the renter confirms the facts, and the rule engine sets every label.

**Ask a question:** the API hides personal details in the question, searches approved official paragraphs, and streams an AI answer whose citations are checked word for word before they show.

## System architecture

*Diagram: Deployed design: UI on Vercel, API on Railway (deployed design · Vercel, Railway, GitHub)*

+ Vercel (React UI)
  + Upload and viewer · pdf.js: text, boxes (Code)
  + Confirm facts · Renter (Person)
  + Report · labels, highlight, source (Code)
  + Ask a question · Renter, streamed answer (Person)
+ Railway: API (FastAPI)
  + Redaction · Presidio, fails closed (Code)
  + Clause and fact finder · AI, Pydantic-checked JSON
  + Rule engine · Python, pytest-tested (Sets every label)
  + Quote check · word for word, then stream (Code)
  + Retrieval · keyword + vector, rerank (Code)
  + Answer writer · AI, cites passages only
+ GitHub, Neon, AI
  + Official sources · GOV.UK API, legislation XML (Code)
  + Daily GitHub Action · compare, pause, open PR (Code)
  + You review the PR · merge = approve (Person)
  + Repo · rules + approved snapshots (Code)
  + Neon Postgres · passages + pgvector, free plan (Code)
  + AI provider · redacted text only
+ Upload and viewer → Redaction
+ Redaction → Clause and fact finder
+ Clause and fact finder → Confirm facts
+ Confirm facts → Rule engine
+ Rule engine → Quote check
+ Quote check → Report
+ Ask a question → Retrieval
+ Retrieval → Answer writer
+ Answer writer → Ask a question
+ Repo → Rule engine
+ Neon Postgres → Retrieval
+ AI provider ↔ Answer writer
+ Official sources → Daily GitHub Action
+ Daily GitHub Action → You review the PR
+ You review the PR → Repo
+ Repo → Neon Postgres

The browser sends only text and boxes, never the PDF. Every AI box calls the provider with redacted text only, the rule engine alone sets labels, and source changes reach production only through a pull request you merge.

## Components and Python libraries

Each part has one job and a short list of libraries; nothing is added until a requirement needs it.

| Part | Where | Job | Libraries |
| --- | --- | --- | --- |
| App shell | Vercel | Pages, routing, server calls | React, TypeScript, Vite, TanStack Router, TanStack Query, Zustand |
| UI | Vercel | Layout, dialogs, tabs, icons, split view | Tailwind CSS v4, Base UI (@base-ui/react), clsx, Inter and Source Serif 4 (self-hosted @fontsource), lucide-react, react-resizable-panels |
| PDF viewer | Vercel | Show the PDF, read text and boxes, draw highlights | pdfjs-dist, eval support off |
| Question pages | Vercel | 4 eligibility questions, 3 fact pages (up to 5 if signed) and Check your answers | Native inputs, regex checks |
| API client | Vercel | Typed calls and streamed reads | openapi-typescript, openapi-fetch, fetch streams |
| API | Railway | Endpoints, validation, streaming, rate limits | FastAPI, Uvicorn, Pydantic v2, pydantic-settings, sse-starlette, slowapi |
| Redaction | Railway | Hide personal details before any AI call; fail closed | Presidio, spaCy en\_core\_web\_sm, UK regex patterns |
| Clause and fact finder | Railway | AI reads clauses and facts as checked JSON | One AI provider SDK, Pydantic |
| Rule engine | Railway | Sets every label from confirmed facts | Plain Python |
| Retrieval | Railway | Keyword and vector search, then rerank | psycopg 3, pgvector-python, reranker API |
| Answer writer | Railway | Streams a cited answer from retrieved passages | AI provider SDK |
| Quote check | Railway | Confirms every quote word for word | Plain Python |
| Search index | Neon Postgres | Official passages and embeddings | Postgres, pgvector, plain SQL migrations |
| Source check | GitHub Actions | Daily fetch, compare, pause rules, open a pull request | httpx, selectolax |
| Tests and evals | GitHub Actions | Unit, end-to-end and AI evals | Vitest, Testing Library, MSW, Playwright with axe; pytest, Hypothesis, respx |

The server never parses PDFs, so no PDF library is installed in Python. Code quality: Biome for the frontend; ruff and pyright for the backend.

## Frontend design

The UI follows the [design spec v2](https://claude.ai/artifact/8ziygXVQKGCuVZjuQFekE8) and the [navy design canvas](https://claude.ai/artifact/HG7Jj7DGr6VxDRUjkys1RP): 16 screens, each at 1440, 768 and 390 px, in light and dark mode. Components, state and wireframes are in the [frontend UI document](https://claude.ai/artifact/48gn8k5bYYvMpxRt7tCNmL). The browser only shows results; every label, verdict, question and date comes from code on the server.

### Screens and routes

| # | Screen | Route | Base UI parts |
| --- | --- | --- | --- |
| 1 | Home | / | Collapsible (phone menu), Switch (dark mode) |
| 2 | Eligibility question (England, landlord, main home, signed yet) | /start/:step (1 to 4) | Radio Group, Fieldset |
| 3 | Not suitable | /start/not-suitable?reason= | none |
| 4 | Upload | /check/upload | Field (file input plus button); a Reading your agreement state while /api/extract runs |
| 5 | Fact question (dates, rent, deposit; if signed, last rent rise and how) | /check/facts/:step (1 to 3, up to 5 if signed) | Field, Fieldset, Radio Group, Drawer (clause preview on phones and tablets); the “I’m not sure” checkbox is a native input |
| 6 | Check your answers | /check/answers | none |
| 7 | Checking | /check/running | Progress, Alert Dialog (Stop the check?) |
| 8 | Report overview | /report | Toggle (count chips), Tabs (4 under 1024 px, 2 on desktop), Alert Dialog (Start a new check?) |
| 9 | Findings | /report/findings | Toggle (count chips, Not checked included) |
| 10 | Finding detail | /report/findings/:id | Collapsible (How we check this), Toast (Copied) |
| 11 | Document | /report/document | Toolbar (page and zoom); pdf.js draws the page |
| 12 | Next steps | /report/next-steps | Toast (Copied) |
| 13–14 | Ask a question, answer | /ask (its own page, with Back to your report) | Collapsible (answer steps), Toast (Copied), Alert Dialog (Start a new check?) |
| 15 | Report a problem | /report-a-problem | none |
| 16 | Page not found | any other path | none |

See an example report opens /example, which loads the sample agreement (its PDF from public/samples/ and its stored report from GET /api/samples/{id}) into the same report routes, without changing the renter’s own answers. The clause numbers and counts on the canvas, such as 11 clauses and 7 not checked, are sample values; the app shows the ones in the stored report. Problem states appear in place on the screen where they happen; the canvas draws the main ones as their own frames below the main flow and the rest as options on each screen. On desktop the report is one page with two panes (findings 5 columns, PDF 7 columns). The left pane has two tabs, Findings and Next steps, so routes 9 to 12 only change what that pane shows. Under 1024 px they are tabs: Overview, Findings, Next steps, PDF.

### State

- Three Zustand stores hold app state across routes: **check** (eligibility answers, facts, the PDF and its text, extraction, the audit stream and its summary, own or example mode), **ask** (chat turns and the open answer stream) and **ui** (theme, the Copied toast, the report’s chip filter, active finding, PDF page and zoom).
- Only the eligibility answers and the facts are copied to sessionStorage, so going offline, or a reload on the questions, Upload or the report, keeps them. The PDF, its text, the findings and the chat stay in memory. Everything except ui clears when the tab closes or a new check starts.
- TanStack Query handles the plain JSON calls (status, sample, extract); the audit and answer streams use fetch and write each event into the stores.
- A report route with no findings in memory shows “Your answers are still here”; with no saved answers either, it opens /start/1. Choosing the PDF again re-reads it with /api/extract and runs /api/audit with the saved answers. A reload on the fact pages, Check your answers or Checking has no PDF in memory, so the app clears the check and goes back to /start/1. Keeping the answers there is for a later version.

### Design tokens and theming

- Tokens from the spec are CSS variables and keep the same names in Tailwind v4’s theme: `--color-brand` gives `bg-brand` and `text-brand`, `--shadow-elevation-1` gives `shadow-elevation-1`. Light values sit on the root, dark values on the dark theme.
- Dark mode follows the device setting. The header toggle (a switch in the phone menu) saves the choice in localStorage; it is a display setting, not personal data.
- Source Serif 4 for the large headings, quoted clauses and quoted law; Inter for everything else. Both are self-hosted, so no request goes to Google Fonts. Import `@fontsource-variable/source-serif-4/opsz.css`, because the package’s default file has no optical size axis. Money and dates use tabular figures.
- Screens are drawn at 390, 768 and 1440 px. The layout changes at two widths: under 1024 px it is one column with tabs on the report, and at 600 px and under the phone type sizes and 16 px margins apply. Motion is 150, 200 and 300 ms and turns off under reduced motion.
- The header sticks on desktop and hides on scroll down on phones. The page keeps 84 px of scroll padding (124 px on the phone report, where the tabs stick too), so focus is never hidden behind it.
- A print stylesheet powers Print or save as PDF: it hides the header, tabs and PDF pane and prints the verdict, every finding in full, The 5 rules, the clauses not checked and next steps.
- Logo and icons (favicon.svg, favicon.ico, apple-touch-icon, maskable icon-192 and icon-512) live in public/.

### Who builds what on the report

| Part | Built by | How |
| --- | --- | --- |
| Labels and counts | Rule engine | Each finding’s label, summed in the audit summary event |
| Verdict sentence | Rule engine | One of 5 templates picked from the counts, each with a signed and a not-signed line; no score |
| Questions for your landlord | Rule engine | One template per rule, filled with the finding’s numbers |
| Key dates | Rule engine | Earliest rent rise and deposit protection deadline |
| Next-steps wording | Browser | Switches on the Signed yet answer |
| Add to calendar | Browser | Builds an .ics file for each known date; no server call |
| Copy and share | Browser | Clipboard, email and WhatsApp links with the question text only |
| The 5 rules list | Rule engine | Each rule returns Checked with the label of its finding, or Doesn’t apply with a one-line reason such as no clause found or signed before 1 May 2026; Doesn’t apply never becomes a clause label |

## Project structure

One repo with two apps: frontend deploys to Vercel, backend to Railway. Rules and approved source snapshots live in the repo, so every change is reviewed as a pull request.

The decision steps, messages and tests for the 5 MVP rules are in the [MVP rule specs](https://claude.ai/artifact/PXfW9WT19A2rM4GPXSgjoy). Each rule becomes one module in `app/rules/` and one test file.

```text
frontend/                 React app (Vercel)
  src/routes/             home, start, check, report, ask, example, not found
  src/features/layout/    header, phone menu, footer, new-check dialog
  src/features/home/      Home sections
  src/features/upload/    file checks, reading state, file errors
  src/features/checking/  progress steps, live findings, stop dialog
  src/features/pdf/       pdf.js reader, highlight layer
  src/features/questions/ eligibility, fact questions, check your answers
  src/features/report/    verdict card, finding cards, labels
  src/features/next-steps/ landlord questions, key dates, .ics
  src/theme/              tokens (light and dark), fonts, print styles
  src/features/ask/       chat panel, streamed answers
  src/stores/             Zustand stores: check, ask, ui
  src/api/                generated types and client
  src/ui/                 Base UI parts styled with Tailwind
  public/                 logo, favicon, app icons, samples/example-agreement.pdf
backend/                  FastAPI app (Railway)
  app/main.py             app, CORS, rate limits
  app/api/                extract, audit, ask, status, samples
  app/models/             Pydantic request and response models
  app/redaction/          Presidio setup, UK patterns
  app/ai/                 provider client, prompts, output schemas
  app/eligibility/        scope checks
  app/rules/              one module per rule (R1 to R12)
  app/report/             verdict, landlord questions, key dates
  app/retrieval/          keyword + vector search, rerank
  app/evidence/           quote check, citations
  app/db/                 connection, SQL migrations
  tests/                  pytest and Hypothesis
  evals/                  labelled agreements and questions
samples/                  example agreement: clauses, facts and stored report (JSON)
sources/
  approved/               JSON snapshots used in production
  paused.json             rules paused by a pending change
scripts/
  check_sources.py        run by the daily Action
  index_sources.py        split, embed and load approved sources
.github/workflows/        tests, evals, daily source check
```

## API endpoints and shared types

The frontend calls the API directly at its own subdomain. Long tasks stream with server-sent events; everything else is plain JSON.

| Endpoint | Sends | Returns |
| --- | --- | --- |
| POST /api/extract | Page text, sizes and boxes from pdf.js | Clauses and suggested facts, each linked to its place in the PDF (JSON) |
| POST /api/audit | Clauses, confirmed facts and the 4 eligibility answers | Progress, then one finding for each rule a clause matches (a clause can have two; R1 and R6 share one unless both look fine), then a summary with counts, verdict, the 5 rule results, landlord questions and key dates (stream) |
| POST /api/ask | Question, recent chat turns, and the renter’s clauses if loaded | Answer text as it is written, then verified citations (stream) |
| GET /api/status | Nothing | When sources were last checked, and which rules are paused (JSON) |
| GET /api/samples/{id} | Nothing | The sample agreement’s clauses, facts and stored report (findings and summary), made by the same rule engine and kept as JSON in the repo; no AI call (JSON) |

- Types for the frontend are generated from FastAPI’s OpenAPI schema in CI, so the two sides can’t drift apart.
- The streams are POST requests, so the frontend reads them with fetch, not the browser’s EventSource.
- CORS allows only the Vercel domain. Rate limits apply per IP to extract, audit and ask.
- The server keeps nothing between requests: the renter’s clauses and chat turns are sent again with each call.

### Stream events

Each event is a Pydantic model, and the models are exported in the OpenAPI schema, so the frontend’s generated types cover the streams too.

| Stream | Event | Data |
| --- | --- | --- |
| /api/audit | progress | Stage (read, answers, rules, sources), clause number, clause total, seconds left |
| /api/audit | finding | One finding: clause ref, page, boxes, label, rule name and ID (both when R1 and R6 share a finding), title, summary, quote, why, numbers, source (level, title, link, quote, last updated), what to do, landlord question |
| /api/audit | out\_of\_scope | Reason, and up to 20 words quoted from the agreement with their page; the stream ends and Not suitable opens |
| /api/audit | summary | Counts, verdict key, the 5 rule results, Not checked clauses with their reason, landlord questions, key dates |
| /api/audit | error | An error code from the table below |
| /api/ask | step | Step label and status (running or done) |
| /api/ask | text | The next piece of answer text |
| /api/ask | rule\_result | The rule engine’s label for a clause the answer touches |
| /api/ask | citations | Verified citations, sent once every quote is checked; each carries the date its guidance changed, if it changed recently, or a flag while that change waits for review |
| /api/ask | end | done, citation\_failed, cant\_find or out\_of\_scope |
| /api/ask | error | An error code from the table below |

### Error responses

Errors return JSON with a code and a message. File checks (size, pages, type, password, damage, scan) run in the browser and never reach the API.

| Code | HTTP status | When | Screen shows |
| --- | --- | --- | --- |
| invalid\_request | 400 | A field fails the strict checks | The error summary on the page |
| privacy\_failed | 422 | Redaction is not confident | We could not process this safely |
| limit\_person | 429 | This person’s daily limit (per IP) | You have reached today’s limit |
| limit\_service | 429 | The daily AI spend cap | Veynce has reached its limit for today |
| read\_failed | 500 | Any other server error | We could not read your agreement |
| timed\_out | 504 | Over the 60 s processing limit | Reading your agreement took too long |

## Data, request flows and human review

**Stored data:** the database holds one table of official passages (source, version, link, text, full-text index, embedding) and nothing about renters. Rules are Python code and source snapshots are JSON files in the repo.

**Agreement check:**

1. The renter answers 4 eligibility questions in the browser. An out-of-scope answer stops at Not suitable before any upload.
2. The browser reads the PDF with pdf.js and sends page text and boxes to /api/extract.
3. The API redacts the text, asks the AI for clauses and facts, checks the JSON with Pydantic, and maps each clause back to its boxes. The Upload screen shows a short Reading your agreement state meanwhile; no rule runs yet.
4. The renter confirms 3 fact pages (up to 5 if signed), then checks every answer on one page.
5. /api/audit runs the eligibility check (an out\_of\_scope event ends the stream and opens Not suitable), then the AI matches clauses to rules, and the rule engine sets each label.
6. Each finding gets its pinned official paragraph and a quote check, then streams to the Checking screen.
7. The summary event brings the counts, verdict, the 5 rule results, landlord questions and key dates, and the report opens.

**Ask a question:**

1. The browser sends the question, recent turns and any loaded clauses to /api/ask.
2. The API redacts them, runs keyword and vector search over approved passages, and reranks the results.
3. If nothing is relevant, it returns the can’t-find reply with links to Shelter and Citizens Advice.
4. Otherwise the AI streams an answer from the passages and clauses only. Citations are quote-checked and sent at the end; a failed check replaces the answer.

**Human review of source changes:**

1. Every day, a GitHub Action fetches each source from the GOV.UK Content API or legislation.gov.uk’s XML and compares it with the approved snapshot.
2. If a source changed, it adds the affected rules to paused.json on main (their findings show Check this) and opens a pull request with the new snapshot and a diff.
3. You review the change, re-verify or edit the rules, and run the tests.
4. Merging approves the new version: rules unpause and index\_sources.py loads the new passages into the search index.

## Deployment

The UI and the API deploy separately, so a UI change never needs a Python redeploy and every pull request gets a preview link.

| Piece | Platform | Setup |
| --- | --- | --- |
| UI | Vercel (Hobby, free) | Static Vite build; one rewrite so every route serves index.html; preview deploy per pull request; API address as an environment variable |
| API | Railway | Docker image on python:3.12-slim, multi-stage build, production dependencies only, about 250 to 300 MB; CORS limited to the Vercel domain |
| Database | Neon (free plan) | pgvector enabled; holds official passages only; scales to zero when idle |
| Source check, tests, evals | GitHub Actions (free on a public repo) | Daily schedule for sources; tests on every push; AI evals on demand |
| Local | Docker Compose | API, Postgres and the Vite dev server with one command |

Image size is kept down by a multi-stage build, no dev or source-check libraries in production, the small spaCy model set explicitly in Presidio (its default would load the 560 MB large model), and a CI check that fails above 350 MB.

## Security and privacy

- The PDF never leaves the browser; the API holds agreement text in memory for one request only.
- Personal details are removed before any AI or embedding call; redaction fails closed.
- Requests are checked by Pydantic with strict types, fixed options and length limits; unknown fields are rejected.
- Clause text and AI text are always shown as plain text, never as HTML.
- Text in an agreement or question is treated as data; the AI’s output format is fixed and checked, and code sets every label.
- Logs hold IDs, timings and error types only.

## Key decisions

| Decision | Why |
| --- | --- |
| Python and FastAPI for the backend | Presidio runs in the same process, and most backend parts are new code anyway |
| PDF read in the browser | Highlights match the viewer exactly, and the file never leaves the device |
| UI on Vercel, API on Railway | Preview links per pull request; independent deploys |
| Rules and sources in the repo | Every change is a reviewed pull request with history |
| Postgres with pgvector, no ORM | One small table; plain SQL is easier to read |
| Streaming for audit and answers | The renter sees progress instead of a blank screen |
| Embeddings and reranker by API | No local models, so the image stays small |
| Base UI instead of shadcn/ui | Unstyled, accessible parts we style to our own design; one package to update, no copied component code to maintain |
| Verdict, landlord questions and key dates made by code | The AI never sets a result, so the same agreement always gets the same report |
| One question per page, then Check your answers | GOV.UK question-page pattern; easier on phones and catches wrong facts before the check runs |
| Two confirmations only: Stop the check, and Start a new check | Both guard a step that loses work; nothing else interrupts, and phones use a small bottom sheet only for a clause preview |
| Light and dark from one token set | The canvas stylesheet and the code use the same CSS variable names, so design and code stay in step |
| Print or save as PDF, no share link | Nothing is stored on the server, so there is nothing to link to |
| Zustand for app state | Three small stores (check, ask, ui) shared across routes and streams, with only the answers persisted |
