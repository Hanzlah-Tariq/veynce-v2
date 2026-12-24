# Tenancy agreement checker: frontend UI document

Dec 23, 2026 · @hanzlah

## Scope and sources

The frontend is 16 screens built from 94 React components, three Zustand stores and five API endpoints. This document covers the UI only; the backend is out of scope.

It is built from four sources: the [high-level design](https://claude.ai/artifact/9PTFxK6azch3r142dH467j) (frontend section), the [navy design canvas](https://claude.ai/artifact/HG7Jj7DGr6VxDRUjkys1RP), the [design spec v2](https://claude.ai/artifact/8ziygXVQKGCuVZjuQFekE8) and the [SRS](https://claude.ai/artifact/CVYPrD3Rd4x5kksmSRwQ5k). Screens, states and copy follow the navy canvas; routes and endpoints follow the high-level design. Where the sources disagreed, the text points to a settled question (Q1 to Q18) listed at the end; the SRS, the high-level design, the design spec and the [rule specs](https://claude.ai/artifact/PXfW9WT19A2rM4GPXSgjoy) now say the same.

### Look and tokens

The look is navy with Source Serif 4 headings. Colours, type sizes, spacing, shadows and the style of every state are in the design spec, under Design tokens and Components and states.

- Components use the token names from the canvas stylesheet, such as `--color-brand` and `--shadow-elevation-1`. No component holds a colour value of its own.
- `src/theme/` holds the light and dark values, the fonts and the print styles.
- The pale-blue `--color-secure-*` tokens are for the privacy panels on Home and Upload and for the drop zone border, nothing else.

### Screens and routes

| # | Screen | Route |
| --- | --- | --- |
| 1 | Home | / |
| 2 | Eligibility question (4) | /start/:step |
| 3 | Not suitable | /start/not-suitable?reason= |
| 4 | Upload, with the Reading your agreement state | /check/upload |
| 5 | Fact question | /check/facts/:step (1 to 3, up to 5 if signed) |
| 6 | Check your answers | /check/answers |
| 7 | Checking | /check/running |
| 8 | Report overview | /report |
| 9 | Findings | /report/findings |
| 10 | Finding detail | /report/findings/:id |
| 11 | Document | /report/document |
| 12 | Next steps | /report/next-steps |
| 13–14 | Ask a question and its answer | /ask (its own page) |
| 15 | Report a problem | /report-a-problem |
| 16 | Page not found | any other path |
| – | Example report | /example loads the sample PDF and its stored report into routes 8 to 12 |
| – | Problem states | shown in place where they happen: 2, 4, 5, 7, 8–12 and 13–14 |

### State: three Zustand stores

Three Zustand stores hold the app state, as in the high-level design and the SRS. Server JSON calls stay on TanStack Query; the audit and answer streams use fetch and write their events into the stores.

| Store | Slice | Holds | Kept in |
| --- | --- | --- | --- |
| check | eligibility | The 4 answers: England, landlord, main home, signed yet | sessionStorage |
| check | facts | Signing date, start date, rent and how often, deposit, deposit paid date, last rent rise and how, each with a Not sure flag | sessionStorage |
| check | document | The chosen PDF, its name, size and page count, the pdf.js document, page text and boxes | memory |
| check | extraction | /api/extract status, clauses and suggested facts with their PDF locations | memory |
| check | audit | Stream status, progress steps, findings, and the summary: counts, verdict, 5 rule results, landlord questions, key dates | memory |
| check | mode | Own check or example; in example mode also the sample’s document, clauses, facts and report, so the renter’s own answers stay untouched | memory |
| ask | turns | Each question, its streamed answer text, steps, verified citations and end state | memory |
| ask | stream | Status of the open answer stream and its abort handle | memory |
| ask | useAgreement | Whether answers use the loaded agreement | memory |
| ui | theme | Light, dark or follow the device | localStorage |
| ui | toast | The Copied message | memory |
| ui | report | Count-chip filter, active finding, PDF page and zoom | memory |

TanStack Query holds three server calls: **status** (GET /api/status), **sample** (GET /api/samples/{id}) and **extract** (POST /api/extract). The PDF and its text never reach sessionStorage; starting a new check clears every slice except ui. A reload on the fact pages, Check your answers or Checking does the same and opens /start/1, because the PDF is no longer in memory (Q18).

## Component inventory

94 components cover the 16 screens: 10 in the app shell, 20 shared UI parts, 5 PDF parts and 59 screen components. Props are what a parent passes in; what a component reads from a store is in its diagram. Problem states are states of FileError, PrivacyFailedNotice, Banner, VerdictCard and ErrorSummary, not separate components.

### App shell (src/features/layout)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| AppShell | none; renders the matched route | theme light or dark; header shown or hidden | all |
| SkipLink | targetId | hidden; visible on focus | all |
| SiteHeader | none | sticky at 1024 px and up; hides on scroll down and returns on scroll up below 1024 px; not sticky at 500 px tall or less; menu open or closed | all |
| Logo | showDescriptor | descriptor hidden on phones; colours follow the theme | all |
| NavLinks | layout: bar · menu; onCheckAgreement | current page; Your report shown only when a report exists and it is not the example | all |
| ThemeToggle | variant: icon · switch | light; dark; hover; focus | all |
| MobileMenu | open; onOpenChange | open; closed | all, below 1024 px |
| SiteFooter | variant: full · line | full on Home; one line elsewhere | all |
| NewCheckDialog | open; onOpenChange | open; closed (Q5) | 8–14 |
| ToastRegion | none | empty; Copied for 4 s, announced | 10, 12, 14 |

### Shared UI parts (src/ui)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| Button | variant: primary · secondary · tertiary · destructive; size: lg 48 · md 44; type; loading; disabled; onClick | default; hover; focus; pressed; disabled; loading | all |
| TextLink | to or href; variant: inline · arrow · back; external | default; hover (thicker underline); focus; visited | all |
| RadioCardGroup | name; legend; legendIsHeading; hint; options (id, label, sub); value; error; onValueChange | per card: default, hover, focus, selected, selected and hovered; group error | 2, 5 |
| TextInput | id; label; hint; prefix (£); inputMode; value; error; disabled; onChange | default; hover; focus; filled; error; disabled | 5 |
| DateInput | id; legend; hint; value (day, month, year); error; errorFields; disabled; onChange | default; focus; error on the group or one field; disabled when Not sure is ticked | 5 |
| Checkbox | label; checked; onCheckedChange | unchecked; checked; focus | 5 |
| ErrorSummary | errors (text, targetId) | hidden; shown and focused | 2, 4, 5 |
| StepProgress | step; total; label | static (Q2) | 2, 4, 5, 6 |
| StatusTag | status: crit · warn · ok · none | static, never focusable | 1, 7–11, 14 |
| CountChip | status; count; label; pressed; onPressedChange | default; hover (no change); focus; selected | 8, 9 |
| Banner | tone: info · warning · offline; title; text; action | static, never dismissible; offline is a white card with a heading, announced, and Try again | 3, 4, 7, 8–12, 14 |
| SummaryList | title; rows (label, value, changeTo, changeLabel) | default; link hover; focus | 6 |
| ClauseQuote | text; clauseRef; page | static, serif quote style | 1, 3, 5, 10 |
| SourceBlock | level; quote; title; url; host; checkedOn | default; link hover; focus | 10 |
| CalculationTable | rows (label, value); total (label, value, over or under) | over the limit (critical total); under the limit (success total) | 10 |
| HelpLinks | items (name, description, href); layout: cards · list | default; hover; focus | 3, 12, 14 |
| CopyButton | text; label; srLabel | default; hover; focus | 10, 12, 14 |
| ConfirmDialog | open; title; description; confirmLabel; cancelLabel; onConfirm; onOpenChange | open; closed | 7, 8–14 |
| Skeleton | variant: findings · pdf-page | shown while loading | 8, 9, 11 |
| PrivacyNote | variant: short · long | static; long sits in the pale-blue privacy panel; both say the PDF file stays on the device and its text goes to our servers; long adds that the answers are sent too | 1, 4 |

### PDF (src/features/pdf)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| PdfViewer | variant: pane · full | loading; page; zoom; highlight focused | 8–12 desktop pane; 11 on phones |
| PdfToolbar | page; pageCount; zoom; onPrevPage; onNextPage; onZoomIn; onZoomOut | default; first or last page; on desktop zoom buttons and “Page 3 of 9” above the page, below 1024 px previous, next and zoom in the sticky bar | 8–12 |
| PdfPage | pdf; pageNumber; scale | rendering; rendered | 5, 7, 8–12, 14 |
| HighlightLayer | boxes (page fractions); status per box; labels; activeId; onSelect | default; active (scrolled to); each label reads the status and a short topic, such as “Likely not allowed · Deposit” | 5, 7, 8–12, 14 |
| PdfPagePreview | pageNumber; highlight; caption | loading; shown | 5, 7, 14 (desktop aside) |

### Home (src/features/home)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| HomePage | route: none | – | 1 |
| HeroSection | none | static | 1 |
| HowItWorks | none | static, 4 steps | 1 |
| ExampleFindingPreview | none | static sample finding, shown inside HeroSection | 1 |
| WhatWeCheck | rulesCheckedOn | the 5 rules; date loading; date shown | 1 |
| YourData | none | static, in the pale-blue privacy panel | 1 |

### Questions (src/features/questions)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| EligibilityQuestionPage | route: step 1–4; search: return | unanswered; answered; error; exit answer chosen; last step (the button reads Continue to upload) | 2 |
| NotSuitablePage | search: reason (lodger · england · council · housing-association · main-home · unclear · agreement-lodger · agreement-england · agreement-landlord) | before upload, with the “Nothing was uploaded and nothing was stored” banner; after upload, with the agreement quote; could not confirm | 3 |
| FactQuestionPage | route: step; search: return | one step shown; error; clause sheet open; no PDF in memory: starts again (Q18) | 5 |
| DatesStep | signed; value; suggested; errors; onChange | signing date only when signed; date errors: empty, no month, not a real date, short year, in the future; Not sure | 5 |
| RentStep | value; suggested; errors; onChange | Not sure; frequency not chosen | 5 |
| DepositStep | signed; value; suggested; errors; onChange | deposit paid date only when signed; Not sure | 5 |
| LastRiseStep | value; error; onChange | not gone up; on a date (date fields shown); not sure; error | 5, signed only (Q1) |
| RiseMethodStep | value; error; onChange | Form 4 or 4A; rent review clause; not sure; error | 5, signed with a date (Q1) |
| FoundOnHint | page; clauseRef; onPreview | Preview button on phones and tablets only | 5 |
| ClausePreviewSheet | open; onOpenChange; clause (text, ref, page) | open; closed | 5, phones and tablets |
| CheckAnswersPage | route: none | not signed; signed, with extra rows (Q1); no PDF in memory: starts again (Q18) | 6 |

### Upload (src/features/upload)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| UploadPage | route: none | no file; file chosen; reading; done; privacy failed; file error; read error; offline | 4 |
| FileDropZone | error; onFileSelected | empty; drag over; error; button only on phones and tablets | 4 |
| FileCard | name; pageCount; sizeBytes; onReplace | file chosen, text found on every page | 4 |
| FileError | code: too-big · too-many-pages · not-pdf · password · damaged · scan · read-failed · timed-out · limit-person · limit-service; pageCount; onRetry | one message per code; Try again or Back to home | 4 |
| ReadingStatus | status: reading · done; activeStep; clauseCount | reading (3 steps, announced); done | 4 |
| PrivacyFailedNotice | onRetry | static | 4 |

### Checking (src/features/checking)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| CheckingPage | route: none | running; offline (check stopped, Stop check hidden, Try again starts it again); stop dialog open; error; no PDF in memory: starts again (Q18) | 7 |
| CheckSteps | steps (label, status: done · active · waiting · stopped); clauseIndex; clauseTotal | progress bar value | 7 |
| LiveFindings | findings | empty; growing list, count announced | 7 |
| StopCheckDialog | open; onOpenChange; onStop | open; closed | 7 |

### Report (src/features/report)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| ReportLayout | route: none; parent of 8–12 | no findings (Q7), which hides the tabs, PDF pane and Ask bar; own or example; guidance banner; two panes at 1024 px and up, four tabs below | 8–12 |
| ReportHeader | isExample; fileName; signed | own; example; Ask about this agreement at the top right on desktop | 8–12 |
| ReportReloadedState | none | static | 8–12 after a reload |
| VerdictCard | verdict: critical · warning · fine · some · none; counts; signed; fileName; clauseCount; rulesCheckedOn | 5 verdicts (Q3), worded for one or several; chips only for critical and warning; holds the rules-out-of-date banner | 8; 8–12 on desktop |
| CountChipGroup | counts | none selected; one selected; a chip with 0 is hidden | 8, 9 |
| ReportTabs | variant: phone (4 tabs) · pane (2 tabs); findingsCount | default; hover (no change); focus; selected | 8–12 |
| FindingsList | variant: overview · full | grouped by status; filtered; nothing matches; loading | 8, 9 |
| FindingCard | finding; selected; compact; onSelect | default; hover; focus; selected (linked to the PDF); being re-checked | 7, 8, 9 |
| NotCheckedSection | variant: summary · list; clauses | summary card; filtered list; every clause when no rule applied; hidden at 0; failure labels: extraction failed, not enough information, unsupported, out of scope | 8, 9 |
| RulesList | ruleResults (name; Checked with the label of its finding, or Doesn’t apply with a reason) | static | 8, 9 |
| NextStepsTeaser | questionCount; dateCount | with questions and dates; dates only; no rule applied (free advice only) | 8 |
| FindingDetail | route: id | crit, warn or ok; with or without numbers; What to do, with or without a landlord question; being re-checked; Show in document below 1024 px only | 10 |
| HowWeCheck | rules (name, id; two when R1 and R6 share a card); source (title, url, site, level, updated); lastChecked | collapsed; expanded | 10 |
| FindingPager | index; total; prevId; nextId | static | 10, below 1024 px |
| DocumentPanel | route: none | phones: full width with the finding bar; desktop: the right pane | 11 |
| CurrentFindingBar | finding; onBack | sticky at the bottom, with the page and zoom controls under it | 11, phones |
| AskBar | none | sticky at the bottom below 1024 px; hidden on a finding, on the PDF tab and after a reload | 8, 9, 12 |

### Next steps (src/features/next-steps)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| NextStepsPanel | route: none | not signed: Before you sign; signed: What you can do now; no questions: says why and points to the clauses not checked | 12 |
| LandlordQuestions | questions | one question (a single Copy question button); several (Copy each, Copy all questions); hidden with none; Copied | 12 |
| KeyDates | dates (deposit deadline, earliest rent rise); signed | not signed: Within 30 days of paying it, no calendar link; signed: the date; hidden when no rule applied | 12 |

### Ask (src/features/ask)

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| AskPage | route: none | empty; answering; with an agreement; without one (“Official sources only”, no rule label, Show in document or PDF pane) | 13–14 |
| AgreementContextToggle | fileName; useAgreement; onToggle | using the agreement; official sources only; hidden without an agreement | 13–14 |
| SuggestedQuestions | questions; onPick | static chips | 13 |
| ChatThread | turns | status announced politely | 14 |
| ChatMessage | turn; role: question · answer | streaming; done; stopped; error; citation failed; can’t find; out of scope; guidance changed; daily limit | 14 |
| AnswerSteps | steps; streaming | running; done, folded to “3 steps · done” (“1 step · done” without an agreement) | 14 |
| SourcesList | citations | hidden until verified; cards on phones | 14 |
| AnswerNotice | kind: stopped · error · citation-failed · cant-find · out-of-scope · daily-limit · guidance-changed; onRetry | one message per kind; guidance-changed gives the date and says the new version is used, or that the change is still being re-checked (not drawn on the canvas, same banner) | 14 |
| AskComposer | disabled; onSubmit | empty; typing; disabled while streaming | 13–14 |

### Other routes

| Component | Props | States | Screens |
| --- | --- | --- | --- |
| ExampleRoute | route: none | loading; error | /example (Q8) |
| ReportProblemPage | route: none | static | Report a problem (Q6) |
| NotFoundPage | route: none | static | 16 |

## Component diagrams

Each diagram shows one component: its children, the props it receives, the events it emits, the store slices it reads and writes, and any API call, stream or route change. Leaf parts with no store or API access share one diagram per group, one row per component.

```mermaid
flowchart LR
  p[/"props in"/] --> c["Component"]
  c --> k["Child component"]
  c -.-> e(["event out, for example onSelect"])
  s[("store.slice")] -.->|reads| c
  c -->|writes| s
  c ==>|calls| a{{"API call or stream"}}
  c ==>|navigates| r[["route"]]
```

Shapes: parallelogram for props, rectangle for components, rounded box for events, cylinder for a Zustand slice, hexagon for an API call, a stream or a browser call such as pdf.js or the clipboard, double box for a route.

### App shell

**AppShell** is the root route. It applies the theme to the page and picks the full footer on Home only.

```mermaid
flowchart LR
  c["AppShell"]
  c --> k1["SkipLink"] & k2["SiteHeader"] & k3["Outlet: matched route"] & k4["SiteFooter"] & k5["ToastRegion"]
  s1[("ui.theme")] -.->|reads| c
```

**SkipLink** and **Logo** are leaf parts with no store access.

```mermaid
flowchart LR
  p1[/"targetId"/] --> c1["SkipLink"] --> k1["link to #main-content"]
  p2[/"showDescriptor"/] --> c2["Logo"] --> k2["TextLink to Home"]
```

**SiteHeader** holds the scroll-hide behaviour and the menu. When a report exists, Check an agreement opens the new-check warning instead of leaving.

```mermaid
flowchart LR
  c["SiteHeader"]
  c --> k1["Logo"] & k2["NavLinks layout=bar"] & k3["ThemeToggle variant=icon"] & k4["MobileMenu"] & k5["NewCheckDialog"]
  s1[("check.audit")] -.->|"reads: report exists"| c
  k2 -.-> e1(["onCheckAgreement"])
  e1 -.-> c
  c ==>|"navigates, no report"| r1[["/start/1"]]
```

**NavLinks** renders the same links in the header bar and in the phone menu.

```mermaid
flowchart LR
  p[/"layout · onCheckAgreement"/] --> c["NavLinks"]
  c --> k1["TextLink Check an agreement"] & k2["TextLink Ask a question"] & k3["TextLink Your report"]
  s1[("check.audit")] -.->|"reads: report exists"| c
  s2[("check.mode")] -.->|"reads: example hides Your report"| c
  c -.-> e1(["onCheckAgreement"])
  c ==>|navigates| r1[["/ask · /report"]]
```

**ThemeToggle** is an icon button in the header and a switch in the phone menu.

```mermaid
flowchart LR
  p[/"variant: icon or switch"/] --> c["ThemeToggle"]
  c --> k1["Button or Base UI Switch"]
  s1[("ui.theme")] -.->|reads| c
  c -->|"writes: toggleTheme"| s1
```

**MobileMenu** is a disclosure below 1024 px: a Menu button that opens the links and the dark mode switch (Q11).

```mermaid
flowchart LR
  p[/"open"/] --> c["MobileMenu"]
  c --> k1["Base UI Collapsible: Menu button, aria-expanded"] & k2["NavLinks layout=menu"] & k3["ThemeToggle variant=switch"]
  c -.-> e1(["onOpenChange"])
```

**SiteFooter** is full on Home and one line elsewhere.

```mermaid
flowchart LR
  p[/"variant: full or line"/] --> c["SiteFooter"]
  c --> k1["TextLink Contact"] & k2["TextLink Report a problem"] & k3["TextLink Code on GitHub"] & k4["disclaimer line"] & k5["TextLink Shelter"] & k6["TextLink Citizens Advice"]
  c ==>|navigates| r1[["Report a problem route (Q6)"]]
```

**NewCheckDialog** warns before a new check clears the answers and the report (Q5).

```mermaid
flowchart LR
  p[/"open"/] --> c["NewCheckDialog"]
  c --> k1["ConfirmDialog"]
  c -.-> e1(["onOpenChange"])
  c -->|"writes: startNewCheck"| s1[("check: all slices")]
  c -->|"writes: reset"| s2[("ui.report")]
  c ==>|navigates| r1[["/start/1"]]
```

**ToastRegion** shows the only toast, Copied, for 4 seconds.

```mermaid
flowchart LR
  c["ToastRegion"] --> k1["Base UI Toast"]
  s1[("ui.toast")] -.->|reads| c
  c -->|"writes: clear after 4 s"| s1
```

### Shared UI parts

These parts take props and emit events only. The one exception is CopyButton, which writes the Copied toast.

**Form controls**, one row per component.

```mermaid
flowchart LR
  p1[/"variant · size · type · loading · disabled"/] --> c1["Button"] -.-> e1(["onClick"])
  p2[/"to or href · variant · external"/] --> c2["TextLink"] --> k2["TanStack Router Link or a"]
  p3[/"name · legend · hint · options · value · error"/] --> c3["RadioCardGroup"] --> k3["Base UI Fieldset + Radio Group"]
  c3 -.-> e3(["onValueChange"])
  p4[/"id · label · hint · prefix · inputMode · value · error · disabled"/] --> c4["TextInput"] --> k4["Base UI Field"]
  c4 -.-> e4(["onChange"])
  p5[/"id · legend · hint · value · error · errorFields · disabled"/] --> c5["DateInput"] --> k5["Base UI Fieldset + 3 Field"]
  c5 -.-> e5(["onChange: day, month, year"])
  p6[/"label · checked"/] --> c6["Checkbox"] --> k6["native checkbox"]
  c6 -.-> e6(["onCheckedChange"])
```

**Feedback and dialogs**, one row per component.

```mermaid
flowchart LR
  p1[/"errors: text, targetId"/] --> c1["ErrorSummary"] --> k1["role=alert, links to fields"]
  p2[/"step · total · label"/] --> c2["StepProgress"]
  p3[/"tone · title · text · action"/] --> c3["Banner"] --> k3["Button or TextLink, if it has an action"]
  p4[/"variant: findings or pdf-page"/] --> c4["Skeleton"]
  p5[/"open · title · description · labels"/] --> c5["ConfirmDialog"] --> k5["Base UI Alert Dialog"]
  c5 -.-> e5(["onConfirm · onOpenChange"])
  p6[/"text · label · srLabel"/] --> c6["CopyButton"] --> k6["Button"]
  c6 ==>|calls| a6{{"navigator.clipboard"}}
  c6 -->|"writes: showToast Copied"| s6[("ui.toast")]
```

**Content and status**, one row per component.

```mermaid
flowchart LR
  p1[/"status"/] --> c1["StatusTag"] --> k1["lucide icon + label"]
  p2[/"status · count · label · pressed"/] --> c2["CountChip"] --> k2["Base UI Toggle"]
  c2 -.-> e2(["onPressedChange"])
  p3[/"title · rows"/] --> c3["SummaryList"] --> k3["TextLink Change"]
  p4[/"text · clauseRef · page"/] --> c4["ClauseQuote"]
  p5[/"level · quote · title · url · host · checkedOn"/] --> c5["SourceBlock"] --> k5["TextLink external"]
  p6[/"rows · total"/] --> c6["CalculationTable"]
  p7[/"items · layout"/] --> c7["HelpLinks"] --> k7["TextLink cards"]
  p8[/"variant: short or long"/] --> c8["PrivacyNote"]
```

### PDF

**PdfViewer** is the report’s PDF: the desktop right pane and the PDF tab on phones. It scrolls to the active finding and draws every clause highlight.

```mermaid
flowchart LR
  p[/"variant: pane or full"/] --> c["PdfViewer"]
  c --> k1["PdfToolbar"] & k2["PdfPage, one per page"] & k3["HighlightLayer, one per page"] & k4["Skeleton pdf-page"]
  s1[("check.document")] -.->|"reads: pdf.js document"| c
  s2[("check.audit")] -.->|"reads: findings and boxes"| c
  s3[("check.extraction")] -.->|"reads: Not checked clause boxes"| c
  s4[("check.mode")] -.->|"reads: example watermark"| c
  s5[("ui.report")] -.->|"reads: activeFindingId, page, zoom"| c
  c -->|"writes: setPdfPage, setZoom, setActiveFinding"| s5
```

**PdfToolbar** pages and zooms the viewer.

```mermaid
flowchart LR
  p[/"page · pageCount · zoom"/] --> c["PdfToolbar"] --> k1["Base UI Toolbar + Buttons"]
  c -.-> e1(["onPrevPage · onNextPage"]) & e2(["onZoomIn · onZoomOut"])
```

**PdfPage** draws one page with pdf.js, eval support off.

```mermaid
flowchart LR
  p[/"pdf · pageNumber · scale"/] --> c["PdfPage"] --> k1["canvas"]
  c ==>|calls| a1{{"pdfjs-dist: getPage, render"}}
```

**HighlightLayer** turns stored page fractions into boxes at any zoom, using the one tested conversion from FR-C5.

```mermaid
flowchart LR
  p[/"boxes · statuses · labels · activeId"/] --> c["HighlightLayer"]
  c --> k1["one button per clause box"] & k2["toViewport helper, FR-C5"]
  c -.-> e1(["onSelect id"])
```

**PdfPagePreview** shows one page with one highlight beside a fact question, the Checking screen and an answer.

```mermaid
flowchart LR
  p[/"pageNumber · highlight · caption"/] --> c["PdfPagePreview"]
  c --> k1["PdfPage"] & k2["HighlightLayer"]
  s1[("check.document")] -.->|"reads: pdf.js document"| c
```

### Home

**HomePage** fetches the rules-checked date once and passes it to What we check.

```mermaid
flowchart LR
  c["HomePage"]
  c --> k1["HeroSection"] & k2["HowItWorks"] & k3["WhatWeCheck"] & k4["YourData"]
  k1 --> k5["ExampleFindingPreview"]
  c ==>|calls| a1{{"GET /api/status via TanStack Query"}}
  a1 -.->|rulesCheckedOn| k3
```

**Home sections**, one row per component. Only the hero links anywhere, and the example finding sits inside it.

```mermaid
flowchart LR
  c1["HeroSection"] --> k1["TextLink Start your check, primary button style"] & k2["TextLink See an example report"] & k3["PrivacyNote short"] & c2["ExampleFindingPreview"]
  c1 ==>|navigates| r1[["/start/1 · /example"]]
  c2 --> k4["static page with clause 4.1 highlighted"] & k5["StatusTag"] & k6["quoted law"] & k7["TextLink to the law"]
  c3["HowItWorks"] --> k8["4 numbered steps"]
  p1[/"rulesCheckedOn"/] --> c4["WhatWeCheck"] --> k9["list of the 5 rules and their limits"]
  c5["YourData"] --> k10["privacy list"]
```

### Questions

**EligibilityQuestionPage** is one template for the 4 questions. An exit answer goes to Not suitable before any upload.

```mermaid
flowchart LR
  p[/"route: step 1 to 4 · search: return"/] --> c["EligibilityQuestionPage"]
  c --> k1["TextLink back"] & k2["ErrorSummary"] & k3["StepProgress"] & k4["RadioCardGroup, question as h1"] & k5["Button Continue"]
  s1[("check.eligibility")] -.->|reads| c
  c -->|"writes: setEligibility"| s1
  c ==>|"navigates: next question"| r1[["/start/next"]]
  c ==>|"navigates: exit answer"| r2[["/start/not-suitable?reason"]]
  c ==>|"navigates: after question 4"| r3[["/check/upload"]]
  c ==>|"navigates: return=check-answers"| r4[["/check/answers"]]
```

**NotSuitablePage** explains which answer ruled the check out. After upload it also quotes the agreement.

```mermaid
flowchart LR
  p[/"search: reason"/] --> c["NotSuitablePage"]
  c --> k1["TextLink back"] & k2["Banner info, before upload only"] & k3["ClauseQuote, after upload only"] & k4["HelpLinks, chosen by reason"] & k5["TextLink actions"]
  s1[("check.audit")] -.->|"reads: agreement quote and page"| c
  c -->|"writes: clearDocument on Choose a different PDF"| s2[("check.document")]
  c ==>|navigates| r1[["/start/question · /check/upload · /start/1"]]
```

**FactQuestionPage** shows one fact step at a time, pre-filled from the extracted facts. Which steps appear depends on the Signed yet answer (Q1).

```mermaid
flowchart LR
  p[/"route: step · search: return"/] --> c["FactQuestionPage"]
  c --> k1["TextLink back"] & k2["ErrorSummary"] & k3["StepProgress"] & k4["one step component"] & k5["Button Continue"] & k6["PdfPagePreview, desktop"] & k7["ClausePreviewSheet, phones"]
  s1[("check.eligibility")] -.->|"reads: signed sets the steps"| c
  s2[("check.extraction")] -.->|"reads: suggested facts and locations"| c
  s3[("check.facts")] -.->|reads| c
  c -->|"writes: setFact"| s3
  c ==>|navigates| r1[["/check/facts/next · /check/answers"]]
```

**Fact steps**, one row per component. Each reports changes up; the page validates and saves on Continue.

```mermaid
flowchart LR
  p1[/"signed · value · suggested · errors"/] --> c1["DatesStep"] --> k1["DateInput signed, if signed"] & k2["DateInput start date"] & k3["Checkbox Not sure, per date"] & k4["FoundOnHint"]
  c1 -.-> e1(["onChange · onPreview"])
  p2[/"value · suggested · errors"/] --> c2["RentStep"] --> k5["TextInput with £"] & k6["Checkbox Not sure"] & k7["RadioCardGroup, how often"] & k8["FoundOnHint"]
  c2 -.-> e2(["onChange · onPreview"])
  p3[/"signed · value · suggested · errors"/] --> c3["DepositStep"] --> k9["TextInput with £"] & k10["Checkbox Not sure"] & k11["DateInput paid on, if signed"] & k12["FoundOnHint"]
  c3 -.-> e3(["onChange · onPreview"])
  p4[/"value · error"/] --> c4["LastRiseStep"] --> k13["RadioCardGroup"] & k14["DateInput, when On a date"] & k15["Why we ask aside"]
  c4 -.-> e4(["onChange"])
  p5[/"value · error"/] --> c5["RiseMethodStep"] --> k16["RadioCardGroup, question as h1"]
  c5 -.-> e5(["onChange"])
```

**FoundOnHint** and **ClausePreviewSheet** show where a fact was found. The sheet is the only bottom sheet and holds the clause text alone.

```mermaid
flowchart LR
  p1[/"page · clauseRef"/] --> c1["FoundOnHint"] --> k1["Button Preview, phones only"]
  c1 -.-> e1(["onPreview"])
  p2[/"open · clause"/] --> c2["ClausePreviewSheet"] --> k2["Base UI Drawer"] & k3["ClauseQuote"]
  c2 -.-> e2(["onOpenChange"])
```

**CheckAnswersPage** lists every answer with a Change link and starts the check.

```mermaid
flowchart LR
  c["CheckAnswersPage"]
  c --> k1["TextLink back"] & k2["StepProgress"] & k3["SummaryList About you"] & k4["SummaryList Your agreement"] & k5["Button Get my report"]
  s1[("check.eligibility")] -.->|reads| c
  s2[("check.facts")] -.->|reads| c
  s3[("check.document")] -.->|"reads: file name, pages"| c
  c -->|"writes: resetAudit"| s4[("check.audit")]
  c ==>|"navigates: Change"| r1[["/start/n or /check/facts/n with return=check-answers"]]
  c ==>|"navigates: Get my report"| r2[["/check/running"]]
```

### Upload

**UploadPage** reads the PDF in the browser first, then sends only page text and boxes to /api/extract. No rule runs here.

```mermaid
flowchart LR
  c["UploadPage"]
  c --> k1["Banner offline"] & k2["TextLink back"] & k3["ErrorSummary"] & k4["StepProgress"] & k5["FileDropZone or FileCard"] & k6["FileError"] & k7["PrivacyNote long"] & k8["Button Read my agreement"] & k9["ReadingStatus"] & k10["PrivacyFailedNotice"]
  c ==>|"calls on file chosen"| a1{{"pdfjs-dist: open, check, read text and boxes"}}
  s1[("check.document")] -.->|reads| c
  c -->|"writes: setDocument, clearDocument"| s1
  c ==>|"calls on Read my agreement"| a2{{"POST /api/extract via TanStack Query"}}
  s2[("check.extraction")] -.->|reads| c
  c -->|"writes: status, clauses, suggested facts"| s2
  c ==>|navigates| r1[["/check/facts/1 · /start/4 · /ask · /"]]
```

**FileDropZone** is a drop area with a button on desktop and a button alone on phones. Nothing depends on drag.

```mermaid
flowchart LR
  p[/"error"/] --> c["FileDropZone"] --> k1["drop area, desktop"] & k2["Button Choose a PDF"] & k3["hidden file input"]
  c -.-> e1(["onFileSelected file"])
```

**Upload parts**, one row per component.

```mermaid
flowchart LR
  p1[/"name · pageCount · sizeBytes"/] --> c1["FileCard"] --> k1["Button Replace"]
  c1 -.-> e1(["onReplace"])
  p2[/"code · pageCount"/] --> c2["FileError"] --> k2["Button Try again"] & k3["TextLink Back to home"] & k4["TextLink Ask a question instead, scans"]
  c2 -.-> e2(["onRetry"])
  p3[/"status · activeStep · clauseCount"/] --> c3["ReadingStatus"] --> k5["3 steps, aria-live polite"] & k6["TextLink Check the facts we found"]
  c3 ==>|navigates| r3[["/check/facts/1"]]
  c4["PrivacyFailedNotice"] --> k7["Button Try again"] & k8["TextLink Report a problem"]
  c4 -.-> e4(["onRetry"])
```

### Checking

**CheckingPage** opens the audit stream on mount and turns each event into a store update. The report opens when the summary event arrives.

```mermaid
flowchart LR
  c["CheckingPage"]
  c --> k1["Banner offline"] & k2["CheckSteps"] & k3["LiveFindings"] & k4["PdfPagePreview, desktop"] & k5["Button Stop check"] & k6["StopCheckDialog"]
  s1[("check.extraction")] -.->|"reads: clauses"| c
  s2[("check.facts")] -.->|reads| c
  s3[("check.eligibility")] -.->|reads| c
  c ==>|"opens on mount"| a1{{"POST /api/audit, SSE read with fetch"}}
  a1 -.->|"events: progress, finding, summary, out of scope, error"| c
  c -->|"writes: startAudit, applyAuditEvent, cancelAudit"| s4[("check.audit")]
  s4 -.->|"reads: steps, findings, status"| c
  c ==>|"navigates: summary"| r1[["/report"]]
  c ==>|"navigates: out of scope"| r2[["/start/not-suitable?reason=agreement-..."]]
  c ==>|"navigates: stopped"| r3[["/check/answers"]]
```

**Checking parts**, one row per component.

```mermaid
flowchart LR
  p1[/"steps · clauseIndex · clauseTotal"/] --> c1["CheckSteps"] --> k1["Base UI Progress"] & k2["step list"]
  p2[/"findings"/] --> c2["LiveFindings"] --> k3["FindingCard compact"] & k4["count, role=status"]
  p3[/"open"/] --> c3["StopCheckDialog"] --> k5["ConfirmDialog: Keep checking, Stop check"]
  c3 -.-> e3(["onOpenChange · onStop"])
```

### Report

**ReportLayout** is the parent route of screens 8 to 12. At 1024 px and up it splits into findings (5 columns) and the PDF (7 columns) with react-resizable-panels; below that it shows four tabs. In example mode every report component reads the sample’s data from check.mode instead of check.document, check.extraction and check.audit. After a reload with no findings in memory it shows only the header, ReportReloadedState and the footer.

```mermaid
flowchart LR
  c["ReportLayout"]
  c --> k1["ReportHeader"] & k2["Banner: example, guidance"] & k3["VerdictCard"] & k4["ReportTabs"] & k5["Outlet: routes 8 to 12"] & k6["PdfViewer variant=pane, desktop"] & k7["AskBar, below 1024 px"] & k8["ReportReloadedState"]
  s1[("check.audit")] -.->|"reads: findings, summary"| c
  s2[("check.mode")] -.->|"reads: own or example data"| c
  s3[("check.document")] -.->|"reads: PDF still loaded"| c
  s4[("check.eligibility")] -.->|"reads: signed"| c
  c ==>|calls| a1{{"GET /api/status via TanStack Query"}}
  c ==>|"navigates: no answers and no findings (Q7)"| r1[["/start/1"]]
```

**VerdictCard** shows the verdict sentence the rule engine picked. Print uses the browser with the print stylesheet.

```mermaid
flowchart LR
  p[/"verdict · counts · signed · fileName · clauseCount · rulesCheckedOn"/] --> c["VerdictCard"]
  c --> k1["verdict icon and sentence"] & k2["Banner warning, rules out of date"] & k3["CountChipGroup, critical and warning only"] & k4["TextLink Edit facts"] & k5["Button Print or save as PDF"]
  c ==>|calls| a1{{"window.print with print.css"}}
  c ==>|navigates| r1[["/check/answers"]]
```

**CountChipGroup** filters findings. On Overview, choosing a chip also opens Findings.

```mermaid
flowchart LR
  p[/"counts"/] --> c["CountChipGroup"] --> k1["CountChip x4, any with 0 hidden"]
  s1[("ui.report")] -.->|"reads: filter"| c
  c -->|"writes: setFilter"| s1
  c ==>|"navigates, from Overview"| r1[["/report/findings"]]
```

**ReportTabs** are links styled as tabs, so each tab has its own URL.

```mermaid
flowchart LR
  p[/"variant: phone or pane · findingsCount"/] --> c["ReportTabs"] --> k1["Base UI Tabs, one tab per route"]
  c ==>|navigates| r1[["/report · /report/findings · /report/next-steps · /report/document"]]
```

**FindingsList** groups findings most serious first and applies the chip filter.

```mermaid
flowchart LR
  p[/"variant: overview or full"/] --> c["FindingsList"]
  c --> k1["CountChipGroup, phones"] & k2["filter status, role=status"] & k3["status group headings"] & k4["FindingCard per finding"] & k5["empty filter state"] & k6["NotCheckedSection list"] & k7["Skeleton findings"]
  s1[("check.audit")] -.->|"reads: findings"| c
  s2[("ui.report")] -.->|"reads: filter, activeFindingId"| c
  c -->|"writes: setFilter null, setActiveFinding"| s2
```

**FindingCard** links to the detail and, when selected, to its highlight in the PDF.

```mermaid
flowchart LR
  p[/"finding · selected · compact"/] --> c["FindingCard"] --> k1["StatusTag"] & k2["Being re-checked badge"]
  c -.-> e1(["onSelect"])
  c ==>|navigates| r1[["/report/findings/:id"]]
```

**NotCheckedSection** is a summary card under the findings, and the list its “Show the 7 clauses” link or the Not checked chip filters to (Q17). The list holds the clauses no rule covers and the clause failures, with “Not checked does not mean they are fine”.

```mermaid
flowchart LR
  p[/"variant: summary or list · clauses"/] --> c["NotCheckedSection"]
  c --> k1["StatusTag none and the clause count"] & k2["Button Show the 7 clauses, summary"] & k3["Button Show in document, per clause, list"]
  c -->|"writes: setFilter none, setActiveFinding clause"| s1[("ui.report")]
  c ==>|navigates| r1[["/report/findings · /report/document"]]
```

**FindingDetail** opens inline in the left pane on desktop and as a full page on phones.

```mermaid
flowchart LR
  p[/"route: id"/] --> c["FindingDetail"]
  c --> k1["TextLink All findings"] & k2["StatusTag"] & k3["ClauseQuote"] & k4["Button Show in document, below 1024 px"] & k5["CalculationTable"] & k6["SourceBlock"] & k7["What to do, with CopyButton question"] & k8["HowWeCheck"] & k9["FindingPager, below 1024 px"]
  s1[("check.audit")] -.->|"reads: finding by id"| c
  c -->|"writes: setActiveFinding"| s2[("ui.report")]
  c ==>|calls| a1{{"GET /api/status: last checked date"}}
  c ==>|"navigates: below 1024 px"| r1[["/report/document"]]
```

**DocumentPanel** is the PDF tab on phones and tablets. A sticky bar at the bottom holds the current finding, Back to finding, and the page and zoom controls.

```mermaid
flowchart LR
  c["DocumentPanel"] --> k1["PdfViewer variant=full"] & k2["CurrentFindingBar with PdfToolbar, below 1024 px"]
  s1[("ui.report")] -.->|"reads: activeFindingId"| c
  s2[("check.audit")] -.->|"reads: findings"| c
  c ==>|"navigates: Back to finding"| r1[["/report/findings/:id"]]
```

**Report parts**, one row per component.

```mermaid
flowchart LR
  p1[/"isExample · fileName · signed"/] --> c1["ReportHeader"] --> k1["TextLink Ask about this agreement, desktop"]
  c2["ReportReloadedState"] --> k2["TextLink Choose your PDF"]
  c2 ==>|navigates| r2[["/check/upload"]]
  p3[/"ruleResults"/] --> c3["RulesList"]
  p4[/"questionCount · dateCount"/] --> c4["NextStepsTeaser"] --> k4["Button See next steps"]
  c4 ==>|navigates| r4[["/report/next-steps"]]
  p5[/"rules · source · lastChecked"/] --> c5["HowWeCheck"] --> k5["Base UI Collapsible"] & k6["TextLink to the source"]
  p6[/"index · total · prevId · nextId"/] --> c6["FindingPager"] --> k7["TextLink Previous"] & k8["TextLink Next"]
  p7[/"finding"/] --> c7["CurrentFindingBar"] --> k9["StatusTag"] & k10["Button Back to finding"] & k12["PdfToolbar"]
  c7 -.-> e7(["onBack"])
  c8["AskBar"] --> k11["TextLink Ask about this agreement"]
  c8 ==>|navigates| r8[["/ask"]]
```

### Next steps

**NextStepsPanel** shows what the rule engine built. Only the heading and wording switch on the Signed yet answer.

```mermaid
flowchart LR
  c["NextStepsPanel"] --> k1["heading: Before you sign or What you can do now"] & k2["LandlordQuestions"] & k3["KeyDates"] & k4["HelpLinks"]
  s1[("check.audit")] -.->|"reads: summary questions and key dates"| c
  s2[("check.eligibility")] -.->|"reads: signed"| c
```

**LandlordQuestions** shares the question text only: copy, email or WhatsApp.

```mermaid
flowchart LR
  p[/"questions"/] --> c["LandlordQuestions"] --> k1["CopyButton per question, when several"] & k2["CopyButton Copy question or Copy all questions"] & k3["TextLink Send by email, mailto"] & k4["TextLink Send on WhatsApp, wa.me"]
```

**KeyDates** builds the calendar file in the browser, with no server call.

```mermaid
flowchart LR
  p[/"dates · signed"/] --> c["KeyDates"] --> k1["date rows, tabular figures"] & k2["TextLink Add to calendar, per known date"]
  c ==>|"calls on Add to calendar"| a1{{"lib/ics builds an .ics file and downloads it"}}
```

### Ask

**AskPage** works with or without an agreement. It sends recent turns and, if chosen, the renter’s clauses with each question, because the server keeps nothing.

```mermaid
flowchart LR
  c["AskPage"]
  c --> k1["TextLink Back to your report"] & k2["AgreementContextToggle"] & k3["SuggestedQuestions, empty state"] & k4["How answers work note"] & k5["ChatThread"] & k6["AskComposer"] & k7["PdfPagePreview, desktop"] & k8["NewCheckDialog"]
  s1[("ask.turns")] -.->|reads| c
  s2[("ask.stream")] -.->|"reads: streaming"| c
  s3[("ask.useAgreement")] -.->|reads| c
  s4[("check.extraction")] -.->|"reads: clauses to send"| c
  s5[("check.document")] -.->|"reads: file name, PDF"| c
  c -->|"writes: addTurn, appendAnswer, setStatus"| s1
  c -->|"writes: open, abort"| s2
  c -->|"writes: toggle"| s3
  c ==>|"calls on submit"| a1{{"POST /api/ask, SSE read with fetch"}}
  a1 -.->|"events: steps, text, citations, end state"| c
```

**Ask inputs**, one row per component.

```mermaid
flowchart LR
  p1[/"fileName · useAgreement"/] --> c1["AgreementContextToggle"] --> k1["Button: Ask without the agreement or Use my agreement"]
  c1 -.-> e1(["onToggle"])
  p2[/"questions"/] --> c2["SuggestedQuestions"] --> k2["Button chip per question"]
  c2 -.-> e2(["onPick question"])
  p3[/"disabled"/] --> c3["AskComposer"] --> k3["label Your question"] & k4["input"] & k5["Button Send, icon"] & k6["disclaimer line"]
  c3 -.-> e3(["onSubmit question"])
```

**ChatThread** renders the turns and announces status changes politely.

```mermaid
flowchart LR
  p[/"turns"/] --> c["ChatThread"] --> k1["ChatMessage question, per turn"] & k2["ChatMessage answer, per turn"] & k3["status line, aria-live polite"]
```

**ChatMessage** shows sources only after every quote is checked. A failed check replaces the answer with a notice.

```mermaid
flowchart LR
  p[/"turn · role"/] --> c["ChatMessage"]
  c --> k1["AnswerSteps"] & k2["answer text with numbered citation links"] & k3["StatusTag and rule, when a rule applies"] & k4["Button Show in document"] & k5["SourcesList"] & k6["CopyButton Copy answer"] & k7["Button Stop answering"] & k8["AnswerNotice"]
  c -.-> e1(["onStop · onRetry"])
  c -->|"writes: setActiveFinding"| s1[("ui.report")]
  c ==>|"navigates: Show in document"| r1[["/report/document"]]
```

**Answer parts**, one row per component.

```mermaid
flowchart LR
  p1[/"steps · streaming"/] --> c1["AnswerSteps"] --> k1["Base UI Collapsible, 3 steps done, or 1 without an agreement"]
  p2[/"citations"/] --> c2["SourcesList"] --> k2["TextLink per source, cards on phones"]
  p3[/"kind"/] --> c3["AnswerNotice"] --> k3["Button Ask again or Try again"] & k4["HelpLinks Shelter, Citizens Advice"] & k5["TextLink Back to your report"]
  c3 -.-> e3(["onRetry"])
```

### Other routes

**ExampleRoute** loads the sample into the report routes without touching the renter’s own answers. The report is stored, so no audit runs and no AI is called (Q8).

```mermaid
flowchart LR
  c["ExampleRoute"] --> k1["Skeleton"]
  c ==>|calls| a1{{"GET /api/samples/id via TanStack Query: clauses, facts, stored report"}}
  c ==>|loads| a2{{"public/samples/example-agreement.pdf"}}
  c -->|"writes: mode example, sample document, clauses, facts, report"| s1[("check.mode")]
  c ==>|"navigates when ready"| r1[["/report"]]
```

**ReportProblemPage** and **NotFoundPage** are static.

```mermaid
flowchart LR
  c1["ReportProblemPage"] --> k1["TextLink Email us, mailto"]
  c2["NotFoundPage"] --> k2["TextLink Go to the home page"] & k3["TextLink See an example report"]
  c2 ==>|navigates| r2[["/ · /example"]]
```

## Component tree

One root route, AppShell, wraps every screen; the report is a parent route whose five child routes swap only the left pane on desktop. Shared UI parts sit inside most screens, so they appear once, in the dotted box, instead of under every screen.

```mermaid
flowchart LR
  entry["main.tsx: QueryClientProvider, RouterProvider"] --> shell["AppShell, root route"]
  shell --> skip["SkipLink"] & header["SiteHeader"] & outlet["Router Outlet"] & footer["SiteFooter"] & toast["ToastRegion"]
  header --> logo["Logo"] & nav["NavLinks"] & theme["ThemeToggle"] & menu["MobileMenu"] & newcheck["NewCheckDialog"]
  outlet --> home["/ HomePage"]
  home --> h1["HeroSection"] & h2["HowItWorks"] & h3["WhatWeCheck"] & h4["YourData"]
  h1 --> h5["ExampleFindingPreview"]
  outlet --> elig["/start/:step EligibilityQuestionPage"]
  elig --> e1["ErrorSummary · StepProgress · RadioCardGroup"]
  outlet --> ns["/start/not-suitable NotSuitablePage"]
  ns --> n1["ClauseQuote · HelpLinks"]
  outlet --> up["/check/upload UploadPage"]
  up --> u1["FileDropZone"] & u2["FileCard"] & u3["FileError"] & u4["ReadingStatus"] & u5["PrivacyFailedNotice"]
  outlet --> facts["/check/facts/:step FactQuestionPage"]
  facts --> f1["DatesStep"] & f2["RentStep"] & f3["DepositStep"] & f4["LastRiseStep"] & f5["RiseMethodStep"] & f6["FoundOnHint"] & f7["ClausePreviewSheet"] & f8["PdfPagePreview"]
  outlet --> ans["/check/answers CheckAnswersPage"]
  ans --> a1["SummaryList x2"]
  outlet --> run["/check/running CheckingPage"]
  run --> r1["CheckSteps"] & r2["LiveFindings"] & r3["PdfPagePreview"] & r4["StopCheckDialog"]
  outlet --> rep["/report ReportLayout"]
  rep --> rp1["ReportHeader"] & rp2["Banner"] & rp3["VerdictCard"] & rp4["ReportTabs"] & rp5["PdfViewer pane"] & rp6["AskBar"] & rp7["ReportReloadedState"]
  rp3 --> rp8["CountChipGroup"]
  rp5 --> rp9["PdfToolbar · PdfPage · HighlightLayer"]
  rep --> ov["index: Overview"] & fl["findings: FindingsList"] & fd["findings/:id FindingDetail"] & dv["document: DocumentPanel"] & nx["next-steps: NextStepsPanel"]
  ov --> ov1["FindingsList overview · NotCheckedSection summary · RulesList · NextStepsTeaser"]
  fl --> fl1["FindingCard · NotCheckedSection list · RulesList"]
  fd --> fd1["ClauseQuote · CalculationTable · SourceBlock · CopyButton · HowWeCheck · FindingPager"]
  dv --> dv1["CurrentFindingBar · PdfViewer full"]
  nx --> nx1["LandlordQuestions · KeyDates · HelpLinks"]
  outlet --> ask["/ask AskPage"]
  ask --> k1["AgreementContextToggle"] & k2["SuggestedQuestions"] & k3["ChatThread"] & k4["AskComposer"] & k5["PdfPagePreview"]
  k3 --> k6["ChatMessage"]
  k6 --> k7["AnswerSteps · SourcesList · AnswerNotice"]
  outlet --> ex["/example ExampleRoute"]
  outlet --> rpp["Report a problem: ReportProblemPage (Q6)"]
  outlet --> nf["any other path: NotFoundPage"]
  shell -.-> shared["Shared UI parts, used inside the screens:<br/>Button · TextLink · RadioCardGroup · TextInput · DateInput<br/>Checkbox · ErrorSummary · StepProgress · StatusTag · CountChip<br/>Banner · SummaryList · ClauseQuote · SourceBlock · CalculationTable<br/>HelpLinks · CopyButton · ConfirmDialog · Skeleton · PrivacyNote"]
```

The PDF pane lives on ReportLayout, not on a child route, so it stays mounted and keeps its scroll position while the left pane changes.

## Data flow

Every flow follows one loop: the renter acts, a component calls a store action, the store changes, and the components that read that slice re-render. API results never render directly; they land in a store first, except the status query, which TanStack Query caches.

### Eligibility questions

No API call. Answers persist to sessionStorage on Continue, so a reload on the questions or Upload keeps them.

```mermaid
sequenceDiagram
  actor U as Renter
  participant R as RadioCardGroup
  participant P as EligibilityQuestionPage
  participant S as check.eligibility
  participant SS as sessionStorage
  U->>R: picks an answer
  R->>P: onValueChange(id)
  P->>P: holds the choice in local state
  U->>P: Continue
  alt no answer chosen
    P->>P: shows ErrorSummary and the field error
  else answer chosen
    P->>S: setEligibility(step, answer)
    S-->>SS: persist the answers
    S-->>P: re-render with the saved answer
    alt exit answer
      P->>P: navigate to /start/not-suitable?reason
    else question 4 answered
      P->>P: navigate to /check/upload
    else other questions
      P->>P: navigate to the next question
    end
  end
```

### PDF upload and extraction

The file stays in the browser. Only page text, sizes and boxes go to /api/extract.

```mermaid
sequenceDiagram
  actor U as Renter
  participant Z as FileDropZone
  participant P as UploadPage
  participant W as pdf.js worker
  participant D as check.document
  participant Q as extract mutation
  participant API as POST /api/extract
  participant X as check.extraction
  U->>Z: drops or chooses a PDF
  Z->>P: onFileSelected(file)
  P->>P: checks size (10 MB) and PDF signature
  P->>W: open the file, eval support off
  alt cannot use the file
    W-->>P: too many pages, locked, damaged or no text layer
    P->>P: shows FileError and ErrorSummary
  else readable
    W-->>P: page sizes, text and boxes
    P->>D: setDocument(file, pdf, pages)
    D-->>P: FileCard re-renders
  end
  U->>P: Read my agreement
  P->>X: setStatus(reading)
  X-->>P: ReadingStatus shows its 3 steps
  P->>Q: mutate(pages)
  Q->>API: page text, sizes and boxes only
  alt success
    API-->>Q: clauses and suggested facts with PDF locations
    Q-->>P: onSuccess
    P->>X: setExtraction(clauses, suggestedFacts)
    X-->>P: done state with Check the facts we found
  else redaction not confident
    API-->>Q: privacy error
    P->>X: setError(privacy-failed)
    X-->>P: PrivacyFailedNotice
  else limit, timeout or server error
    API-->>Q: 429, timeout or 5xx
    P->>X: setError(code)
    X-->>P: FileError with Try again or Back to home
  end
```

### Fact questions

Suggested facts pre-fill the fields, but only confirmed facts are saved and sent.

```mermaid
sequenceDiagram
  actor U as Renter
  participant P as FactQuestionPage
  participant E as check.eligibility
  participant X as check.extraction
  participant F as check.facts
  participant SS as sessionStorage
  P->>E: read signed, which sets the steps
  P->>F: read confirmed facts
  P->>X: read suggested facts and PDF locations
  P->>P: pre-fill fields, confirmed facts win
  U->>P: edits a value or ticks Not sure
  opt on phones
    U->>P: Preview
    P->>P: opens ClausePreviewSheet
  end
  U->>P: Continue
  P->>P: validates with regex and date checks
  alt invalid
    P->>P: shows ErrorSummary and field errors
  else valid
    P->>F: setFact(values)
    F-->>SS: persist the answers
    P->>P: navigate to the next step or /check/answers
  end
```

### The check stream

The audit stream is a POST, so it is read with fetch, not EventSource. Each event goes through one reducer action, applyAuditEvent.

```mermaid
sequenceDiagram
  actor U as Renter
  participant C as CheckAnswersPage
  participant K as CheckingPage
  participant A as check.audit
  participant API as POST /api/audit (SSE)
  participant V as CheckSteps and LiveFindings
  U->>C: Get my report
  C->>A: resetAudit()
  C->>K: navigate to /check/running
  K->>A: startAudit(), status running
  K->>API: clauses, confirmed facts and 4 answers, with an AbortSignal
  loop until the stream ends
    API-->>K: progress or finding event
    K->>A: applyAuditEvent(event)
    A-->>V: steps, clause count and live findings re-render
  end
  alt summary event
    API-->>K: counts, verdict, 5 rule results, questions, key dates
    K->>A: applyAuditEvent(summary), status done
    K->>K: navigate to /report
  else out of scope event
    API-->>K: reason and agreement quote
    K->>A: applyAuditEvent(out of scope), keeps reason and quote
    K->>K: navigate to /start/not-suitable
  else Stop check confirmed
    U->>K: Stop check, then Stop check in the dialog
    K->>API: abort()
    K->>A: cancelAudit()
    K->>K: navigate to /check/answers
  else offline or error
    K->>API: abort()
    K->>A: status error
    A-->>K: offline card or error, with Try again
  end
```

### The report

The report only reads. The chip filter, active finding, PDF page and zoom live in ui.report, so the list and the PDF stay in step.

```mermaid
sequenceDiagram
  actor U as Renter
  participant L as ReportLayout
  participant A as check.audit
  participant Q as status query
  participant API as GET /api/status
  participant R as ui.report
  participant FL as FindingsList
  participant FD as FindingDetail
  participant V as PdfViewer
  participant T as ui.toast
  L->>A: read findings and summary
  opt no findings in memory
    L->>L: ReportReloadedState or redirect (Q7)
  end
  L->>Q: read status
  Q->>API: request, cached
  API-->>Q: last checked date and paused rules
  Q-->>L: stale banner after 7 days, guidance banner for a paused rule
  U->>FL: taps a count chip
  FL->>R: setFilter(status)
  R-->>FL: filtered list re-renders, status line announced
  U->>FL: opens a finding
  FL->>R: setActiveFinding(id)
  R-->>V: scrolls to the clause and marks it active
  U->>FD: Copy question
  FD->>T: showToast(Copied)
  T-->>U: Copied for 4 seconds, announced
```

### Ask a question

The server keeps nothing, so each question carries the recent turns and, if chosen, the renter’s clauses.

```mermaid
sequenceDiagram
  actor U as Renter
  participant C as AskComposer
  participant P as AskPage
  participant T as ask.turns
  participant S as ask.stream
  participant API as POST /api/ask (SSE)
  participant M as ChatThread
  U->>C: types a question and sends it
  C->>P: onSubmit(question)
  P->>T: addTurn(question), status streaming
  P->>S: open(AbortController)
  P->>API: question, recent turns, clauses if useAgreement
  loop while streaming
    API-->>P: step or text event
    P->>T: appendStep or appendAnswer
    T-->>M: answer grows, status announced politely
  end
  alt citations verified
    API-->>P: citations
    P->>T: setCitations(), status done
    T-->>M: SourcesList appears
  else a citation fails
    API-->>P: answer replaced
    P->>T: status citation-failed
  else no source, out of scope or daily limit
    API-->>P: end state
    P->>T: status cant-find, out-of-scope or daily-limit
  else Stop answering
    U->>M: Stop answering
    M->>P: onStop()
    P->>S: abort()
    P->>T: status stopped
  end
```

## User flow

The main path runs Home, 4 questions, Upload, facts, Check your answers, Checking, then the report. Dotted lines are ways back or exits.

```mermaid
flowchart TD
  home["1 Home"]
  home -->|Start your check| q1["2 Q1 Home in England"]
  home -->|See an example report| ex["/example loads the sample"]
  home -->|Ask a question| ask["13-14 Ask, no agreement"]
  q1 --> q2["2 Q2 Landlord"] --> q3["2 Q3 Main home"] --> q4["2 Q4 Signed yet"]
  q1 & q2 & q3 -.->|exit answer| ns["3 Not suitable"]
  ns -.->|Change my answer| q1
  q4 --> up["4 Upload"]
  up -->|file problem| upe["4 File error: size, pages, type, locked, damaged, scan"]
  upe -->|choose another PDF| up
  upe -.->|scan: Ask a question instead| ask
  up -->|Read my agreement| rd["4 Reading your agreement"]
  rd -->|privacy check failed| pf["4 Could not process safely"]
  pf -->|Try again| rd
  pf -.->|Report a problem| rpp["Report a problem (Q6)"]
  rd -->|read failed or timed out| rde["4 Read error"]
  rde -->|Try again| rd
  rd -->|daily limit: Back to home| home
  rd -->|Check the facts we found| f1["5 Facts: dates"]
  f1 --> f2["5 Facts: rent"] --> f3["5 Facts: deposit"]
  f3 -->|not signed| ca["6 Check your answers"]
  f3 -->|signed| f4["5 Facts: last rent rise (Q1)"]
  f4 -->|on a date| f5["5 Facts: how it went up (Q1)"]
  f4 -->|not gone up or not sure| ca
  f5 --> ca
  ca -.->|Change, return to answers| q1
  ca -.->|Change, return to answers| f1
  ca -->|Get my report| run["7 Checking"]
  run -->|Stop check, confirmed| ca
  run -->|offline| off["7 Offline, check stopped"]
  off -->|Try again| run
  run -->|agreement out of scope| ns2["3 Not suitable, from the agreement"]
  ns2 -->|Choose a different PDF| up
  ns2 -->|Change my answers| q1
  run -->|summary| rep["8 Report overview"]
  rep <--> fnd["9 Findings"]
  fnd <--> det["10 Finding detail"]
  det -->|Show in document| docv["11 Document"]
  docv -->|Back to finding| det
  rep <--> nxt["12 Next steps"]
  rep -->|Edit facts| ca
  rep -->|Ask about this agreement| ask2["13-14 Ask, with the agreement"]
  ask2 -->|Back to your report| rep
  rep -->|Check an agreement| ncd["New check warning (Q5)"]
  ncd -->|Start a new check| q1
  ncd -->|Keep this report| rep
  ex --> exr["8-12 Example report"]
  exr -->|Check your own agreement| q1
  rel["Reload on a report"] --> rld["8 Your answers are still here (Q7)"]
  rld -->|Choose your PDF| up
  rd -.->|after a report reload, with the saved answers| run
  rel2["Reload on facts, your answers or Checking (Q18)"] -->|answers cleared| q1
  unknown["Any unknown path"] --> nf["16 Page not found"]
  nf --> home
  nf --> ex
```

Some problem states change what a screen shows without moving the renter:

- **Report:** rules out of date (over 7 days), guidance changed (a paused rule shows Check this and Being re-checked), none of the 5 rules applied (0 findings, every clause under Not checked, no questions or key dates), and after a reload.
- **Upload and Checking:** offline, with Try again. On Checking the check stops where it was.
- **Ask:** stopped, error, citation failed, can’t find, out of scope, guidance changed and daily limit, each with its next action in place.
- **Question pages:** the error summary at the top links to each wrong field.

On a Change link, the question opens with return=check-answers, and both Continue and Back go back to Check your answers. Elsewhere Back goes to the previous page: Upload to question 4, and Not suitable to the question that ruled it out.

## Screen wireframes

Each sketch shows how the components are arranged at 1440 px, and at 390 px where the layout changes. Tablet frames (768 px) use the phone structure with more room: question pages keep the 680 px column and the report keeps its four tabs. Every screen has the header on top and a one-line footer, which is full on Home only.

### 1 Home

Desktop: headline and start button on the left, the example finding on the right. Below: the 4 steps, the 5 rules with Your data beside them, and the full footer.

```text
+------------------------------------------------------------+
| HEADER: logo · Check an agreement · Ask a question · theme |
+----------------------------+-------------------------------+
| England only               | EXAMPLE example-agreement.pdf |
| Updated for the            | 4. Deposit       Page 3 of 9  |
| Renters' Rights Act        | [4.1 The Tenant shall pay a   |
| H1 Check your tenancy      | deposit of £1,500 ...]        |
| agreement against 5        | 4.2 ...                       |
| renting rules              | ------------------------------|
| Intro: before or after you | [Likely not allowed]  4.1     |
| sign, see which clauses may| Deposit is over the limit     |
| break the rules            | Limit £1,384.61, £115.39 over |
| [ Start your check -> ]    | ------------------------------|
| See an example report      | The law, on deposits over     |
| Free · No account ·        | 5 weeks' rent                 |
| About 2 minutes            | "quote" (serif)               |
| (lock) privacy line        | Tenant Fees Act 2019 ->       |
+----------------------------+-------------------------------+
| HOW IT WORKS (numbered list, no cards)                     |
| 1 Answer 4   2 Choose your   3 Confirm     4 Get your      |
|   questions    agreement       the facts     report        |
+----------------------------------------+-------------------+
| WHAT WE CHECK · rules last checked on  | YOUR DATA (panel) |
| 23 December 2026                       | - PDF read in the |
| Deposit limit           5 weeks' rent  |   browser; its    |
| Rent before you move in 1 month        |   text is sent    |
| How rent can go up      once a year    | - Details removed |
| Rent review clauses     no longer apply|   before any AI   |
| Rent period             a month at most| - Nothing stored  |
| Anything else shows as Not checked     |                   |
+----------------------------------------+-------------------+
| FOOTER: Contact · Report a problem · Code on GitHub        |
| Information, not legal advice · Not a government service   |
| Free advice from Shelter or Citizens Advice                |
+------------------------------------------------------------+
```

Phone: the start button sits on the first screen, with the example link and the privacy line under it. The example finding comes next.

```text
+--------------------------------+
| [V] Veynce      theme  Menu (=)|
+--------------------------------+
| England only                   |
| Updated for the Renters' ...   |
| H1 Check your tenancy          |
| agreement against 5 renting    |
| rules                          |
| Intro                          |
| [ Start your check -> ]        |
| See an example report          |
| Free · No account · 2 minutes  |
| (lock) privacy line            |
| EXAMPLE: clause, result, law   |
| HOW IT WORKS 1 to 4, stacked   |
| WHAT WE CHECK: 5 rules         |
| YOUR DATA panel                |
| FULL FOOTER                    |
+--------------------------------+
```

### 2 Eligibility question

One template for 4 questions, in a centred 680 px column. On phones, Continue sticks to the bottom above the safe area.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
|   < Back                                                   |
|   [ERROR SUMMARY: There is a problem] (after Continue)     |
|   Step 1 of 4: Quick questions                             |
|   H1 Is the home in England?   (legend)                    |
|   Hint: this checker uses the law for England              |
|   [ ( ) Yes                                    ]           |
|   [ ( ) No                                     ]           |
|   [ ( ) Not sure                               ]           |
|   [     We will check the address ...          ]           |
|   [ Continue ]                                             |
+------------------------------------------------------------+
| Information, not legal advice · Not a government service   |
+------------------------------------------------------------+
```

```text
+--------------------------------+
| HEADER                         |
+--------------------------------+
| < Back                         |
| Step 1 of 4: Quick questions   |
| H1 Is the home in England?     |
| Hint                           |
| [ ( ) Yes                  ]   |
| [ ( ) No                   ]   |
| [ ( ) Not sure             ]   |
+--------------------------------+
| [ Continue ]   sticky bottom   |
+--------------------------------+
```

### 3 Not suitable

Says which answer ruled the check out, then where to get free help. On phones the help links are full-width cards.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
|   < Back   (to the question that ruled it out)             |
|   H1 This checker is not for your tenancy                  |
|   You said you live with your landlord ... (reason text)   |
|   "Your agreement says: ..." (page n)   after upload only  |
|   [BANNER: Nothing was uploaded and nothing was stored.]   |
|   H2 Get free advice about your situation                  |
|   [ Shelter -> ] [ Citizens Advice -> ] [ Council -> ]     |
|   Change my answer                                         |
|   After upload: Choose a different PDF · Change my answers |
+------------------------------------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

### 4 Upload

The drop zone becomes a file card once a PDF is chosen. Read my agreement starts the short Reading your agreement state on the same screen. On phones the button sticks to the bottom.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
|   [CARD: You are offline · Try again]     when offline     |
|   < Back                                                   |
|   [ERROR SUMMARY]   on a file error                        |
|   Step 2 of 4: Your agreement                              |
|   H1 Choose your tenancy agreement                         |
|   Hint: a PDF with text you can select, not a scan         |
|   +----------------------------------------------------+   |
|   |  Drag your PDF here   or   [ Choose a PDF ]        |   |
|   |  Selectable text · up to 10 MB · up to 30 pages    |   |
|   +----------------------------------------------------+   |
|   once chosen:                                             |
|   [ sample-agreement.pdf · 9 pages · 412 KB   Replace ]    |
|   [PRIVACY PANEL, pale blue: file stays, text is sent]     |
|   [ Read my agreement ]                                    |
|   READING (announced): v Text read  > Hiding details       |
|                       . Finding clauses, dates, amounts    |
|   DONE: 11 clauses found. Personal details hidden.         |
|   [ Check the facts we found ]                             |
|   No agreement to hand? See an example report              |
+------------------------------------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

```text
+--------------------------------+
| HEADER                         |
+--------------------------------+
| < Back                         |
| Step 2 of 4                    |
| H1 Choose your agreement       |
| [ Choose a PDF ]  no drop zone |
| sample-agreement.pdf · Replace |
| (lock) privacy line            |
| [ Read my agreement ]          |
| Reading steps, then done       |
+--------------------------------+
```

### 5 Fact question

Desktop puts the PDF page beside the question with the found value highlighted. Phones show “Found on page 2 · Preview”, which opens the only bottom sheet. “How often do you pay it?” offers Every month, Every 4 weeks, Every 2 weeks, Every week, Every 3 months, Every year, Other and Not sure.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------+-----------------------------+
| < Back                       | sample-agreement.pdf        |
| Step 3 of 4: Check the facts | Page 2 of 9                 |
| H1 How much is your rent?    | +-------------------------+ |
| We found this in clause 3.1  | | 3. Rent                 | |
| Rent  [ £ 1,200.00       ]   | | 3.1 The rent is         | |
| (pin) Found on page 2        | | [£1,200 per calendar    | |
| or [ ] I'm not sure          | |  month] <- Found here   | |
| How often do you pay it?     | | 3.2 ...                 | |
| [ ( ) Every month        ]   | +-------------------------+ |
| [ ( ) Every 4 weeks      ]   | Names and addresses are     |
| [ ( ) ... 5 more options ]   | hidden from the AI, but     |
| [ ( ) Not sure           ]   | you still see your PDF.     |
| [ Continue ]                 |                             |
+------------------------------+-----------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

```text
+--------------------------------+
| HEADER                         |
+--------------------------------+
| < Back                         |
| Step 3 of 4                    |
| H1 How much is your rent?      |
| Rent [ £ 1,200.00          ]   |
| Found on page 2 · Preview      |
| [ ] I'm not sure of the rent   |
| How often? radio cards         |
+--------------------------------+
| [ Continue ]   sticky bottom   |
+--------------------------------+
```

```text
+--------------------------------+
| Found in your agreement    (x) |
| "3.1 The rent is £1,200 per    |
| calendar month, payable on     |
| the 1st of each month."        |
| Clause 3.1 · page 2            |
+--------------------------------+
```

### 6 Check your answers

Two summary lists with a Change link per row; Get my report starts the check. On phones each row stacks label, value, Change, and Get my report sticks to the bottom.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
|   < Back                                                   |
|   Step 3 of 4: Check the facts                             |
|   H1 Check your answers                                    |
|   H2 About you                                             |
|   Home in England     Yes                          Change  |
|   Your landlord       A private landlord ...       Change  |
|   Your main home      Yes                          Change  |
|   Signed the agreement  No, not yet                Change  |
|   H2 Your agreement   sample-agreement.pdf · 9 pages       |
|   Signing date        Not signed yet ...                   |
|   Tenancy start date  1 February 2027              Change  |
|   Rent                £1,200.00 every month        Change  |
|   Deposit             £1,500.00                    Change  |
|   [ Get my report ]                                        |
|   You can change these facts later from your report.       |
+------------------------------------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

### 7 Checking

Steps and live findings on the left, the page being read on the right. Stop check opens the confirmation dialog below; on phones there is no PDF and Stop check is a text button. Going offline stops the check: a card with Try again appears at the top, and Stop check goes away.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
| H1 Checking your agreement                      Stop check |
| Clause 6 of 11 · about 20 seconds left ·                   |
| results appear as they are ready                           |
| [===========================-----------------------]       |
+------------------------------+-----------------------------+
| WHAT IS HAPPENING            | sample-agreement.pdf        |
| v Agreement read, 11 clauses | Page 2 of 9                 |
| v Your 8 answers confirmed   | +-------------------------+ |
| > Checking the 5 rules       | | 3. Rent                 | |
| . Matching official sources  | | 3.1 [green highlight]   | |
| FOUND SO FAR                 | | 3.2 [red highlight]     | |
| [Likely not allowed] 3.2     | | 3.5 (dashed: being read)| |
| [Looks fine] 3.1             | +-------------------------+ |
| Usually takes under a minute.|                             |
+------------------------------+-----------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

```text
+------------------------------------------------------------+
| [CARD: You are offline. Keep this page open, or you will   |
| have to start from the first question. [ Try again ] ]     |
| H1 Checking your agreement              (no Stop check)    |
| Stopped at clause 6 of 11                                  |
| [===========================-----------------------]       |
+------------------------------+-----------------------------+
| WHAT IS HAPPENING            | sample-agreement.pdf        |
| v Agreement read, 11 clauses | Page 2 of 9                 |
| v Your 8 answers confirmed   |                             |
| || Check stopped             |                             |
| . Matching official sources  |                             |
| FOUND SO FAR (2 results)     |                             |
+------------------------------+-----------------------------+
```

```text
+------------------------------------------------+
| Stop the check?                                |
| The results so far will be lost. You keep      |
| your answers and your PDF.                     |
| [ Keep checking ]   [ Stop check ]             |
+------------------------------------------------+
```

### 8 Report overview

On desktop the verdict card spans the page, then findings (5 columns) sit beside the sticky PDF (7 columns). Routes 9 to 12 change only the left pane.

```text
+------------------------------------------------------------+
| HEADER (+ Your report)                                     |
+------------------------------------------------------------+
| H1 Your report                [ Ask about this agreement ] |
| sample-agreement.pdf · not signed yet                      |
| [BANNER: example, or guidance changed]                     |
| +--------------------------------------------------------+ |
| | [BANNER: rules out of date, when over 7 days]          | |
| | (!) 2 things in this agreement are likely not allowed  | |
| | Raise them with your landlord before you sign.         | |
| | 1 more thing needs checking.                           | |
| | [2 Likely not allowed] [1 Check this] [1 Looks fine]   | |
| | [7 Not checked]                                        | |
| | sample-agreement.pdf · 11 clauses · Rules checked on   | |
| | [date] · We check 5 rules · England only               | |
| | Information, not legal advice.                         | |
| | Edit facts                 [ Print or save as PDF ]    | |
| +--------------------------------------------------------+ |
+-----------------------------+------------------------------+
| [Findings (3)] [Next steps] | PDF, sticky 84 px from top   |
| Findings · 3 to check,      | file  - 100% +  Page 3 of 9  |
| 1 passed                    | +--------------------------+ |
| LIKELY NOT ALLOWED          | | 4. Deposit               | |
| [card] Deposit over limit   | | [Likely not allowed]     | |
| [card] Rent before move in  | | 4.1 The Tenant shall     | |
| CHECK THIS                  | | pay a deposit of £1,500  | |
| [card] Rent increase        | | 4.2 ...                  | |
| LOOKS FINE                  | | [Not checked] 5.2 ...    | |
| [card] Rent paid monthly    | +--------------------------+ |
| NOT CHECKED · 7 clauses     |                              |
| Show the 7 clauses          |                              |
| THE 5 RULES                 |                              |
| Rent before you move in:    |                              |
| Checked ... (5 rows)        |                              |
| Your next steps are ready   |                              |
| [ See next steps ]          |                              |
+-----------------------------+------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

Phones and tablets: four tabs stick under the header, and Ask about this agreement sticks to the bottom.

```text
+--------------------------------+
| HEADER                         |
+--------------------------------+
| Overview|Findings 3|Next|PDF   |
+--------------------------------+
| H1 Your report                 |
| VERDICT CARD, chips, actions   |
| [card] finding 1               |
| [card] finding 2               |
| [card] finding 3               |
| [ See all findings -> ]        |
| NOT CHECKED · 7 clauses        |
| THE 5 RULES                    |
| Your next steps are ready      |
| [ See next steps ]             |
+--------------------------------+
| [ Ask about this agreement ]   |
+--------------------------------+
```

### 9 Findings

Grouped most serious first; a chip filters the list and the status line announces the count. Selecting a card scrolls the PDF to its highlight.

```text
+------------------------------------------------------------+
| HEADER, title row and VERDICT CARD as on 8                 |
+-----------------------------+------------------------------+
| [Findings (3)] [Next steps] | PDF scrolled to the          |
| Showing one result type.    | selected clause              |
| Show all findings           | +--------------------------+ |
| LIKELY NOT ALLOWED          | | 3. Rent                  | |
| > [card] Clause 3.2  <----  | | [Likely not allowed]     | |
| [card] Clause 4.1           | | 3.2 On signing, the      | |
| NOT CHECKED · 7 clauses     | | Tenant shall pay £2,400  | |
| THE 5 RULES                 | +--------------------------+ |
+-----------------------------+------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

```text
+--------------------------------+
| Overview|Findings 3|Next|PDF   |
+--------------------------------+
| H1 Your report                 |
| H2 Findings                    |
| 3 to check · 1 passed          |
| [2 crit][1 warn][1 ok][7 nc]   |
| Showing one result type.       |
| Show all findings              |
| LIKELY NOT ALLOWED             |
| [tag] Clause 3.2 · page 2      |
| Too much rent before you move  |
| [tag] Clause 4.1 · page 3      |
| Deposit is over the limit      |
| NOT CHECKED · 7 clauses        |
| THE 5 RULES                    |
+--------------------------------+
| [ Ask about this agreement ]   |
+--------------------------------+
```

### 10 Finding detail

Opens inline in the left pane on desktop, beside the PDF. On phones and tablets it is a full page, with Show in document under the clause and Previous and Next at the bottom.

```text
+------------------------------------------------------------+
| HEADER, title row and VERDICT CARD as on 8                 |
+-----------------------------+------------------------------+
| [Findings (3)] [Next steps] | PDF with this clause         |
| < All findings              | marked active                |
| [Likely not allowed]        |                              |
| Clause 4.1 · page 3         |                              |
| H2 Deposit is over the limit|                              |
| Summary sentence            |                              |
| IN YOUR AGREEMENT           |                              |
| "4.1 The Tenant shall ..."  |                              |
| WHY                         |                              |
| THE NUMBERS (table)         |                              |
| OFFICIAL SOURCE  [Law]      |                              |
| "quote" · source link ->    |                              |
| WHAT TO DO                  |                              |
| Question for your landlord  |                              |
| [ Copy question ]           |                              |
| > How we check this         |                              |
+-----------------------------+------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

```text
+--------------------------------+
| Overview|Findings 3|Next|PDF   |
+--------------------------------+
| H1 Your report                 |
| < All findings                 |
| [tag] Clause 4.1 · page 3      |
| H2 Deposit is over the limit   |
| Same blocks as on desktop, plus|
| Show in document, under the    |
| clause                         |
| [< Previous] 1 of 4 [Next >]   |
+--------------------------------+
```

### 11 Document

On desktop this is the right pane shown above. On phones and tablets it is the PDF tab, full width. A sticky bar at the bottom holds the current finding, Back to finding, and the page and zoom controls.

```text
+--------------------------------+
| Overview|Findings|Next|PDF     |
+--------------------------------+
| H1 Your report                 |
| +----------------------------+ |
| | 4. Deposit                 | |
| | [Likely not allowed]       | |
| | 4.1 The Tenant shall pay a | |
| | deposit of £1,500 ...      | |
| | 4.2 ...                    | |
| +----------------------------+ |
+--------------------------------+
| [tag] Deposit is over the limit|
| [ Back to finding ]    sticky  |
| < Page 3 of 9 >     [-] [+]    |
+--------------------------------+
```

### 12 Next steps

The second tab in the left pane on desktop, and one of the four tabs on phones and tablets. The heading, the questions and the deposit date switch on the Signed yet answer: once signed, the questions ask for any extra money back and the deposit deadline gets its date and Add to calendar.

```text
+------------------------------------------------------------+
| HEADER, title row and VERDICT CARD as on 8                 |
+-----------------------------+------------------------------+
| [Findings (3)] [Next steps] | PDF                          |
| H2 Before you sign          |                              |
| QUESTIONS FOR YOUR LANDLORD |                              |
| 1. Clause 4.1 asks ... Copy |                              |
| 2. Clause 3.2 asks ... Copy |                              |
| 3. Clause 3.5 says ... Copy |                              |
| [ Copy all questions ]      |                              |
| [ Send by email ]           |                              |
| [ Send on WhatsApp ]        |                              |
| KEY DATES                   |                              |
| Within 30 days of paying it:|                              |
| deposit deadline (no link   |                              |
| until the date is known)    |                              |
| 1 February 2028: earliest   |                              |
| rent rise · Add to calendar |                              |
| WHERE TO GET HELP           |                              |
| Shelter · Citizens Advice   |                              |
| Your council                |                              |
+-----------------------------+------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

### 13–14 Ask a question and the answer

A full page at /ask, with the clause the answer highlights beside it on desktop (Q4). The input is pinned to the bottom, with the disclaimer under it.

```text
+------------------------------------------------------------+
| HEADER                                                     |
+-------------------------------------+----------------------+
| < Back to your report               | Clause 4.1 · page 3  |
| H1 Ask a question                   | Highlighted by the   |
| (doc) Using sample-agreement.pdf    | answer               |
| Ask without the agreement           | +------------------+ |
| status line, announced              | | 4. Deposit       | |
| [You] Is my deposit too high?       | | 4.1 [£1,500] ... | |
| > 3 steps · done                    | +------------------+ |
| Yes. Your deposit of £1,500 is      |                      |
| £115.39 over the limit [1] ...      |                      |
| [Likely not allowed] Deposit rule   |                      |
| Show in document                    |                      |
| SOURCES  1 ...  2 ...               |                      |
| [ Copy answer ]                     |                      |
+-------------------------------------+----------------------+
| Your question [______________________________] [ > ]       |
| Answers come only from official sources and your           |
| agreement. Information, not legal advice.                  |
+------------------------------------------------------------+
```

Phones: a full page from the sticky Ask button, with sources as cards under the answer. Without an agreement the page says “Official sources only”, and answers have no rule label, no Show in document and no PDF pane. Before the first question the page shows the agreement toggle, “Try one of these” chips and How answers work above the input.

```text
+--------------------------------+
| HEADER                         |
+--------------------------------+
| < Back to your report          |
| H1 Ask a question              |
| Using sample-agreement.pdf     |
| [You] question                 |
| > steps                        |
| Answer text with [1] [2]       |
| [tag] rule · Show in document  |
| SOURCES as cards               |
| [ Stop answering ]  streaming  |
+--------------------------------+
| [ Ask about your tenancy ] [>] |
| Information, not legal advice  |
+--------------------------------+
```

### Problem states (in place on screens 2 to 14)

Problem states appear in place. On the report, the example and guidance banners sit under the heading and the rules-out-of-date banner sits at the top of the verdict card. The offline card sits at the top of Upload and Checking, the error summary sits above the step label, and the privacy failure replaces the heading and the drop zone.

```text
+------------------------------------------------------------+
| (!) Rules last checked 9 days ago. The law may have        |
|     changed since. Check GOV.UK before relying on this.    |
+------------------------------------------------------------+
| There is a problem                                         |
| - Enter the date the tenancy starts   (links to the field) |
+------------------------------------------------------------+
| (lock) H1 We could not process this safely                 |
| Nothing was sent to the AI and nothing was stored.         |
| [ Try again ]    Report a problem                          |
+------------------------------------------------------------+
```

### 16 Page not found, and 15 Report a problem

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
|   Error 404                                                |
|   H1 Page not found                                        |
|   If you typed the address, check it is correct.           |
|   If you were checking an agreement, you may need          |
|   to start again.                                          |
|   Go to the home page      See an example report           |
+------------------------------------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

```text
+------------------------------------------------------------+
| HEADER                                                     |
+------------------------------------------------------------+
|   H1 Report a problem                                      |
|   Tell us what went wrong and on which page. Do not        |
|   include text from your agreement or personal details.    |
|   Email us ->                                              |
+------------------------------------------------------------+
| FOOTER LINE                                                |
+------------------------------------------------------------+
```

## Settled questions

All 18 points where the sources disagreed are settled. Each follows the canvas where it shows the answer; Q8, Q9, Q10, Q12 and Q18 were not drawn, so they are design choices, written into the high-level design and the SRS too.

| Q | Question | Settled as | Affects |
| --- | --- | --- | --- |
| Q1 | How many fact questions are there, and which? | 3 pages when not signed: dates (start date), rent and how often, deposit. If signed, up to 5: the dates add the signing date, the deposit page adds the date it was paid, then last rent rise, then how it went up (only when it went up on a date). Check your answers adds those rows when signed; when not signed, Signing date reads “Not signed yet. We check the rules as if you sign today.” | /check/facts/:step range, FactQuestionPage, Check your answers rows, check.facts shape |
| Q2 | What does “Step N of 4” count? | Journey stages, as on the canvas: Step 1 of 4: Quick questions; Step 2 of 4: Your agreement; Step 3 of 4: Check the facts (fact pages and Check your answers). Text only, with no bar. | StepProgress props |
| Q3 | Are there 4 verdict templates or 5, and when do the chips show? | 5 templates: critical, warning, fine, some, none, each with a signed and a not-signed line. Chips only under critical and warning; a chip with 0 is hidden. | VerdictCard, summary type |
| Q4 | Is Ask on desktop a side panel beside the report, or its own page? | Its own /ask page, with Back to your report and, on desktop, the highlighted clause beside the answer. | Routes, AskPage |
| Q5 | Is “Start a new check?” allowed as a second modal? | Yes. Stop the check? and Start a new check? are the only two confirmations. | NewCheckDialog |
| Q6 | Which route does Report a problem use, and where does Contact go? | Screen 15 at /report-a-problem, with an Email us link (mailto). Contact in the Home footer uses the same address. Problem states are states of other screens. | Routes, SiteFooter |
| Q7 | What happens on a report route with no findings? | ReportReloadedState (“Your answers are still here”) with Choose your PDF. The PDF is read again (/api/extract), then /api/audit runs with the saved answers and Checking opens; the fact pages are skipped. With no saved answers either, the app opens question 1. | ReportLayout guard, upload flow after a reload |
| Q8 | How does the example report get its PDF and findings? | The PDF is public/samples/example-agreement.pdf. GET /api/samples/{id} returns its clauses, facts and a stored report (findings and summary) made by the same rule engine and kept as JSON in the repo. No audit run and no AI call. | ExampleRoute, public/ assets, check.mode |
| Q9 | What are the stream event names and payloads? | Audit: progress, finding, out\_of\_scope, summary, error. Ask: step, text, rule\_result, citations, end, error. Payloads are in the high-level design and exported in the OpenAPI schema. | api/stream.ts, applyAuditEvent, ask.turns, generated types |
| Q10 | Which error codes does the API return? | JSON with a code and a message: invalid\_request 400, privacy\_failed 422, limit\_person 429, limit\_service 429, read\_failed 500, timed\_out 504. File checks run in the browser. | FileError, AnswerNotice |
| Q11 | Should the phone menu be a Base UI Menu or a disclosure? | A disclosure: a button with aria-expanded that opens the links and a dark mode switch (Base UI Collapsible and Switch). | MobileMenu |
| Q12 | Does chat history survive a reload? | No. Chat lives in memory in the tab, and a reload clears it (FR-H11). | ask store persistence |
| Q13 | Do Start your check and Check your own agreement clear existing answers? | Any action that starts a new check while a report exists (Check an agreement, Start your check, Check your own agreement) shows Start a new check? first. | HeroSection, ExampleRoute, NewCheckDialog |
| Q14 | Does a clause with a missing fact show Check this or Not checked? | A rule that needs a fact marked Not sure gives Check this and names the fact. “Not enough information” is a clause analysis failure, listed under Not checked with the other failures. | FindingCard, NotCheckedSection |
| Q15 | Is the Upload button “Check this agreement” or “Read my agreement”? | Read my agreement. | UploadPage copy |
| Q16 | What goes in the Home footer? | Contact, Report a problem, Code on GitHub, and the disclaimer line, which on Home also links to free advice from Shelter and Citizens Advice. | SiteFooter |
| Q17 | Are Not checked clauses a collapsible section, a chip filter, or both? | A chip filter; the summary card’s “Show the 7 clauses” applies the same filter. No collapsible section. | NotCheckedSection |
| Q18 | What happens after a reload on the fact pages, Check your answers or Checking? | Everything starts again: the answers are cleared and question 1 opens, because the PDF is no longer in memory. This is the MVP choice; keeping the answers there is for a later version. | FactQuestionPage, CheckAnswersPage and CheckingPage guards, check store |
