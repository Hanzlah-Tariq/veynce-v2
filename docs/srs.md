# Tenancy agreement checker – software requirements (SRS)

Dec 23, 2026 · @hanzlah

## Purpose and scope

Version 2 is a rule-backed renter assistant with two features: an agreement check and “Ask a question”. Code decides whether a law applies; AI only extracts facts, explains evidence and answers from official sources.

It is a free, open-source web app for private renters in England. A renter uploads their tenancy agreement to see which clauses are affected by the Renters' Rights Act, or asks a question in plain English. Every finding and every answer links to the official source behind it.

It checks a fixed list of verified rules. Anything outside that list is shown as "Not checked", never as fine. Answers come only from approved official paragraphs; if none fit, the app says so. It gives information, not legal advice.

**Principles**

- The rule engine decides applicability; the AI extracts and explains. Neither stands in for the other.
- When a needed fact is missing, the app says so instead of guessing.
- Green is earned: it means every relevant check passed.
- Answers are grounded: every claim cites an official paragraph or the renter’s own clause, and the chat never sets a label.

**Removed from Veynce:** authentication (Clerk), Stripe billing, multi-tenancy, multi-document brains, job queues, caching layers and GraphRAG.

## Worked example

The same clause can get different results depending on when the agreement was signed. Two private tenancies in London, both with rent paid monthly:

- **Sara:** agreement signed March 2025, tenancy started April 2025.
- **Omar:** agreement signed June 2026, tenancy started July 2026.

| Tenant | Clause | Result | Why |
| --- | --- | --- | --- |
| Sara | "Rent will increase by 5% every year under this rent review clause." | Likely not allowed (Red) | Rent review clauses no longer have effect for tenancies before and since 1 May 2026; rent rises only through a Section 13 notice. If an increase under the clause took effect before 1 May 2026, the app asks when, because the next Section 13 increase must wait 52 weeks after it ([Renters' Rights Act Information Sheet 2026](https://www.gov.uk/government/publications/the-renters-rights-act-information-sheet-2026); [Shelter Legal](https://england.shelter.org.uk/professional_resources/legal/costs_of_renting/rents_and_rent_increases/rent_increases_for_assured_tenants/)) |
| Sara | "The tenant must pay 2 months' rent in advance." | Doesn’t apply (Not affected) | This Renters' Rights Act restriction does not apply to agreements signed before 1 May 2026. That is not a statement that the clause is fine under every other law ([GOV.UK statutory guidance](https://www.gov.uk/government/publications/asking-for-rent-in-advance-guidance-for-local-authorities/asking-for-rent-in-advance-guidance-for-local-authorities)) |
| Sara | "The tenant must keep the garden tidy." | Not checked | No supported rule covers this clause |
| Omar | "The tenant must pay 2 months' rent in advance." | Likely not allowed (Red) | Signed after 1 May 2026 with monthly rent. Before the start date, at most the first month's rent can be asked for (R2a); once the tenancy runs, a term requiring rent ahead of its period has no effect (R2b) ([GOV.UK guide for tenants](https://www.gov.uk/assured-periodic-tenancies-tenants/rent-in-advance-and-deposits)) |

In the app, each row highlights the clause in the PDF and shows the cited paragraph beside it.

## User flow

The renter confirms the key facts before any rule runs, because the facts decide which rules apply.

1. Open Home and choose **Start your check**, **See an example report** or **Ask a question**.
2. Answer 4 eligibility questions, one per page: is the home in England, who is the landlord, will it be the renter’s main home, and have they signed yet. "Not sure" is allowed. An out-of-scope answer opens **Not suitable**, which says which answer ruled it out and links to free advice (Shelter, Citizens Advice, and the services for Wales, Scotland and Northern Ireland). It stops there.
3. Choose the PDF and select **Read my agreement**. The PDF is read in the browser and never uploaded or stored. Only its text reaches the server, and personal details are removed before any AI call. A short “Reading your agreement” wait follows on the same screen; no rule runs yet.
4. Confirm the facts, one page each: the dates, the rent and how often it is paid, and the deposit. If the agreement is signed, the dates include the signing date, the deposit page also asks when it was paid, and up to two more pages ask when the rent last went up and how. Each fact shows where it was found in the PDF. Correct it, or choose "Not sure".
5. Check every answer on one page, change any of them, then choose **Get my report**.
6. Watch the check run: steps first, then findings clause by clause. **Stop check** asks to confirm. If the agreement itself shows the tenancy is out of scope, the check stops and Not suitable quotes the words that show it.
7. Read the report: a verdict sentence, count chips that filter (Not checked included), findings grouped most serious first, the 5 rules each marked Checked or Doesn’t apply, and the PDF with each clause highlighted.
8. Open a finding: the clause, why, the calculation, the official source with its link, what to do, the question to ask, and How we check this.
9. Use **Next steps**: questions for the landlord, key dates with Add to calendar, and where to get help. Print or save the report as a PDF.
10. Ask a question at any time, with or without an agreement. The answer streams in and cites official paragraphs; with an agreement loaded, it also cites the renter’s own clauses.
11. After a reload on the report, the answers are still there: the renter chooses the PDF again and the check runs with the answers they gave. A reload on the fact pages, Check your answers or Checking starts everything again from the first question.

## Functional requirements

Nine parts: facts and eligibility, the rule engine, document evidence, AI interpretation, the report, keeping rules current, personal data redaction, asking questions, and screens.

**A. Facts and eligibility**

- FR-A1 Extract the key facts (signing date, start date, rent amount and how often it is paid, deposit amount, tenancy type and the property’s country), each with the PDF location it came from. The renter confirms them on 3 fact pages (dates, rent and how often, deposit); if signed, the dates add the signing date, the deposit page adds the date it was paid, and up to 2 more pages ask when the rent last went up and how (Form 4 or 4A notice, or a rent review clause).
- FR-A2 The renter confirms or corrects each fact; confirmed facts override extracted ones. If the agreement isn’t signed yet, the rules run as if it is signed today, and Check your answers says so. "Not sure" is allowed.
- FR-A3 Ask 4 eligibility questions before upload (home in England, landlord type, main home, signed yet), then check eligibility again on the server before any rule runs, using those answers, the extracted tenancy type, how the property is used (the renter's only or main home), the landlord and housing category, location (England only) and the statutory exclusions. Lodgers living with the landlord, council tenants, housing association tenants and regulated or protected tenants, and students in halls of residence are out of scope ([Barnet Council summary](https://www.barnet.gov.uk/housing/private-housing/private-tenants/renters-rights-act-tenants)).
- FR-A4 Out of scope, or eligibility that can't be established, ends the check with a plain explanation, never a partial report.
- FR-A5 Keep what the agreement says (clauses) separate from what happened (events). Events the PDF can't prove, such as the date of the last rent increase (asked if signed) or whether rent was paid before signing (R3, after the MVP), are asked as short questions. A rule that needs an unanswered event returns Amber or Not checked.

**B. Rule engine (code, no AI)**

- FR-B1 Each rule is data plus code: an ID, the clause topic it covers, the facts it needs, when it applies, the outcome, and its sources with section numbers.
- FR-B2 Same facts and clause topic always give the same result.
- FR-B3 If a needed fact is missing, the result is Amber with the missing fact named.
- FR-B4 Only rules marked verified against the Act and commencement provisions run in the public app.

**C. Document evidence**

- FR-C1 Read text and positions from the PDF's text layer in the browser with pdf.js. Only text, page sizes and boxes are sent to the server; the PDF file never leaves the device. Reject image-only PDFs with the “We cannot read this PDF” message.
- FR-C2 Split into clauses. Each keeps its original text, page numbers, and boxes as fractions of page width and height, so highlights survive zoom and screen size.
- FR-C3 A clause across pages keeps boxes on each page.
- FR-C4 If a clause can't be mapped back to the PDF, it is marked "extraction failed", never turned into a finding.
- FR-C5 Coordinate system: pages are numbered from 1. For each page store width, height and rotation, taken from the CropBox. Boxes are stored as fractions of the rotated page with the origin at the top left, plus the text offsets they cover. One tested function converts them to PDF.js viewport coordinates at any zoom or rotation.

**D. AI interpretation**

- FR-D1 For each clause, the AI names the supported rule topics it concerns, quoting the exact words that show it.
- FR-D2 The AI writes the plain-English explanation from the rule engine's result. It cannot set or change a label.
- FR-D3 All AI output is JSON checked against a schema; invalid output is retried once, then marked Amber.

**E. Evidence and report**

- FR-E1 Each rule pins its official source paragraphs. Hybrid search and reranking find extra supporting paragraphs, from approved source versions only.
- FR-E2 Every displayed quote is checked word for word against the source.
- FR-E3 Clicking a finding goes to the page, scrolls to the clause, highlights it, and shows the source with a link.
- FR-E4 Progress and findings stream to the browser as each clause is checked (server-sent events), so the renter never waits on a blank screen.

**F. Keeping rules current**

- FR-F1 A scheduled GitHub Action re-fetches every pinned source daily and compares its content hash with the approved one. It reads the GOV.UK Content API (JSON) and legislation.gov.uk’s XML, not the web pages, so cookie banners and page furniture don’t look like changes. Sources are never fetched live on each request.
- FR-F2 When a source changes, every rule that cites it is set to "Needs re-check". It stops producing Red or Green, and affected clauses show Amber with "the official guidance changed recently".
- FR-F3 A person reviews the change as a pull request, then re-verifies or edits the rule. The AI may draft a summary of the change but never rewrites rules.
- FR-F4 Each report shows "rules checked on" a date. If the last successful check is more than 7 days old, the report shows a warning.
- FR-F5 Also watch legislation.gov.uk for amendments and new commencement regulations to the Act; confirm which change feed it offers.
- FR-F6 Sources have two states. The approved version lives in the repo and is used by verified rules, new reports and answers. A changed page is saved as a candidate version and only promoted when its pull request is merged. Every version is an unchanging snapshot, so older reports keep matching their citations. When a version is approved, it is split into passages and embedded into the search index.
- FR-F7 Every daily run is logged (sources checked, which changed, which rules were paused). A change commits a pause flag for the affected rules and opens a pull request, which notifies the maintainer by email.

**G. Personal data redaction**

- FR-G1 Before any text leaves our infrastructure (AI calls, embedding calls, error reports), replace personal details with placeholders: names become \[TENANT\_1\] or \[LANDLORD\]; addresses, postcodes, emails, phone numbers and bank details become typed tags. This covers agreement text and the renter’s questions.
- FR-G2 Keep dates, rent amounts and rent periods, because the rules need them.
- FR-G3 The placeholder map lives in server memory for that request only. The renter always sees the original text in their own PDF.
- FR-G4 Redaction has its own test set; the target is no personal detail reaching the AI in any test agreement or question.
- FR-G5 Redaction is never perfect, so a zero-retention AI provider is still required.
- FR-G6 Fail closed: if redaction errors or isn't confident, nothing is sent to the AI, and the renter sees "We could not process this safely".
- FR-G7 The original and redacted text are kept separate; only the redacted text leaves our infrastructure.
- FR-G8 Redaction tests include names inside definitions, joint tenants, several landlords, UK postcodes, bank details and unusual PDF layouts.
- FR-G9 Redaction uses Microsoft Presidio with spaCy’s small English model (en\_core\_web\_sm), plus custom patterns for UK postcodes and sort codes. Move to the medium model only if the redaction tests show leaks.

**H. Ask a question (RAG)**

- FR-H1 The renter can ask a question in plain English at any time. Without an agreement, answers cover general renting rules; with one loaded, the renter’s own clauses are used too.
- FR-H2 Questions are redacted under section G before any AI or embedding call. The renter’s clauses are sent only with that renter’s questions and are never stored.
- FR-H3 Retrieval searches approved source versions only: keyword and vector search combined, then reranked. The top passages and their source links go to the AI.
- FR-H4 The AI answers only from the retrieved passages and the renter’s clauses, and every claim cites one of them. It never answers from general knowledge.
- FR-H5 Answers stream to the screen as they are written. Citations appear only after each quote is found word for word in its source; if a citation fails, the answer is replaced with “I couldn’t confirm this answer from official sources”.
- FR-H6 If no passage is relevant, the app says it can’t find this in official guidance and links to Shelter or Citizens Advice.
- FR-H7 The chat never sets or changes a label. When a question touches a supported rule and an agreement is loaded, the answer shows the rule engine’s result for that clause.
- FR-H8 If a cited source changed recently, the answer gives the date and says it uses the new version. While a change still waits for review (FR-F2), the answer says the guidance changed recently and is being re-checked.
- FR-H9 Text inside an agreement or a question is treated as data, never as instructions. The answer format is fixed and checked by the server.
- FR-H10 Questions outside scope (Wales, Scotland, Northern Ireland, lodgers, council or housing association tenancies) get “I can only help with questions about private renting in England” and a link to Citizens Advice.
- FR-H11 Chat history lives in memory in the browser tab only; a reload clears it, and the server keeps none.

**I. Screens and report** (from the [design spec v2](https://claude.ai/artifact/8ziygXVQKGCuVZjuQFekE8) and the [navy design canvas](https://claude.ai/artifact/HG7Jj7DGr6VxDRUjkys1RP))

- FR-I1 16 screens, each at 1440, 768 and 390 px, in light and dark mode. Dark mode follows the device, with a toggle in the header and a switch in the phone menu.
- FR-I2 Eligibility and fact questions use one question per page, with a back link, a stage label (“Step 1 of 4: Quick questions”, “Step 2 of 4: Your agreement”, “Step 3 of 4: Check the facts”) and Continue. The stage label is text only, with no bar. A Check your answers page comes before the check runs, and each Change link returns to it.
- FR-I3 The report opens with a verdict sentence chosen by code from the counts, from 5 templates: likely not allowed, needs checking, all fine, some rules didn’t apply, and none applied. Each has a signed and a not-signed line. Count chips sit under the likely-not-allowed and needs-checking verdicts. There is no score or rating.
- FR-I4 Count chips filter the findings; a chip with 0 is hidden. Findings are grouped most serious first. The Not checked chip, and “Show the 7 clauses” on its summary card, list the clauses that weren’t checked, each with Show in document, and say “Not checked does not mean they are fine”.
- FR-I5 Each finding shows the clause, why, the calculation, the official source with its level (law or government guidance) and link, what to do, the question to ask, and How we check this (the rule and its ID, the source and its last-checked date).
- FR-I6 Next steps: one landlord question per flagged clause, built by code from a template per rule (copy one, copy all, email or WhatsApp); key dates (the earliest rent rise, and the deposit protection deadline, which is the last of the 30 days that start when the deposit is paid), with Add to calendar on each known date; and where to get help. Before signing, the deposit deadline reads “Within 30 days of paying it”. The heading and wording change with the Signed yet answer (“Before you sign” or “What you can do now”).
- FR-I7 Print or save as PDF. No share link in v2.
- FR-I8 Desktop report: two panes. The left pane has two tabs, Findings (with the number to check) and Next steps; the right pane is a sticky PDF. Under 1024 px: four tabs, Overview, Findings (with the number to check), Next steps and PDF.
- FR-I9 Problem states appear in place on the screen where they happen: file errors on Upload (over 10 MB, over 30 pages, not a PDF, locked, damaged, scan or photo), read failed, timed out, daily limits (per person and for the whole service), could not process safely, offline (Upload and Checking), form errors with an error summary, rules out of date, guidance changed (the finding shows “Being re-checked”) and none of the rules applied. Report a problem and Page not found are pages of their own.
- FR-I10 Two confirmations only: “Stop the check?” and “Start a new check?” (shown before a new check clears the answers and the report). A phone bottom sheet only for a clause preview. One toast only: “Copied”.
- FR-I11 WCAG 2.2 AA: 44 px targets, status by label and icon, a skip link, typed dates, polite announcements for streaming, reflow at 320 px, reduced motion, and focus never hidden by the sticky header.
- FR-I12 Wording never says “illegal”, “lawyer”, “guaranteed” or “safe to sign”. The disclaimer shows in 3 places: under the verdict, under the Ask box and in the footer.
- FR-I13 The Upload button is “Read my agreement”. It starts a short “Reading your agreement” state (text read, personal details hidden, clauses and facts found). The full Checking screen comes only after Check your answers, when the rules run.
- FR-I14 The report has a card called “The 5 rules” that opens with “We checked all 5 rules”. Each shows “Checked” with the label of its finding, or “Doesn’t apply” with a one-line reason from the rule engine, such as “no clause found” or “signed before 1 May 2026”.
- FR-I15 See an example report opens a sample agreement in the report screens, marked “This is an example report” and “Example agreement – not a real tenancy”. It never changes the renter’s own answers.
- FR-I16 After a reload on the report, the page says “Your answers are still here”. The renter chooses the PDF again, and the check runs with the saved answers. A reload on the fact pages, Check your answers or Checking clears the answers and starts again from the first question, because the PDF is no longer in memory. Keeping them there is for a later version.

### Architecture

*Diagram: Renter app: how it works (how it works · frontend, backend, data)*

+ Frontend (React)
  + 1\. Upload PDF · read in the browser (Code)
  + 2\. Confirm facts · dates, rent and deposit (Person)
  + 3\. Report · labels, highlight, source (Code)
  + 4\. Ask a question · streamed, cited answer (Person)
+ Backend (FastAPI)
  + Hide personal details · Presidio, before any AI call (Code)
  + Find clauses and facts · AI reads, never decides
  + Rule engine · code applies the rules (Decides Red, Amber or Green)
  + RAG answer · search, then AI cites sources
+ Data
  + Official sources · GOV.UK, legislation; daily check (Code)
  + Rule book · 5 rules you approve, 8 later (Person)
  + Search index · official paragraphs, pgvector (Code)
+ 1\. Upload PDF → Hide personal details
+ Hide personal details → Find clauses and facts
+ Find clauses and facts → 2. Confirm facts
+ 2\. Confirm facts → Rule engine
+ Rule book → Rule engine
+ Rule engine → 3. Report
+ 4\. Ask a question → RAG answer
+ RAG answer → 4. Ask a question
+ Search index → RAG answer
+ Official sources → Rule book
+ Official sources → Search index

The AI never sets a label: it extracts facts and clauses and writes explanations, while the rule engine alone decides whether a rule applies. Ask a question reuses the same redaction, retrieval and quote check, and adds a streamed, cited answer.

## Legal sources and rule table

No rule runs in the public app until it has been checked against the Act, its commencement regulations and transitional provisions, with section numbers recorded.

The 5 MVP rules were last checked against legislation.gov.uk and GOV.UK on 23 December 2026. The exact decision steps, messages and tests for the 5 MVP rules are in the [MVP rule specs](https://claude.ai/artifact/PXfW9WT19A2rM4GPXSgjoy).

**Source levels, strongest first.** Each finding shows which level its source is.

1. Primary legislation: the [Renters' Rights Act 2025](https://www.legislation.gov.uk/ukpga/2025/26/contents).
2. Commencement and transitional regulations: these set when each part applies and to which tenancies.
3. Statutory guidance, such as [Asking for rent in advance](https://www.gov.uk/government/publications/asking-for-rent-in-advance-guidance-for-local-authorities/asking-for-rent-in-advance-guidance-for-local-authorities).
4. Other official guidance: the [overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants) and the [Information Sheet 2026](https://www.gov.uk/government/publications/the-renters-rights-act-information-sheet-2026).

Store each source with its URL, level, fetch date and a content hash, so a changed page is noticed.

**Draft rules (the MVP ships 5; target 10 to 15 later)**

| ID | Clause topic | Facts and conditions | Draft outcome | Status |
| --- | --- | --- | --- | --- |
| R1 | Rent review clause | In-scope tenancy, existing or new. Ask: when did the rent last go up, and how (Form 4 or the review clause)? | Red: the clause no longer works; rent rises only by Form 4A. An increase under the clause agreed before 1 May 2026 but starting after it does not apply. After any increase that took effect before 1 May 2026, the next can't take effect for a year (52 weeks). Amber if the clause lets the rent go up but doesn’t say how, or doesn’t name Form 4A or section 13. Green if it only refers to the section 13 process. The last increase is optional and only changes the message | Verified |
| R2a | Initial rent before the tenancy starts | Signed on or after 1 May 2026; rent frequency. Excluded: social housing let by a private registered provider, and homelessness lets under Part 7 of the Housing Act 1996 (the ban on rent before signing still covers them) | Red if more than the first month's rent (monthly rent) or the first 28 days' rent (shorter rent periods), or if rent is required before signing. Amber if the signing date, the rent or how often it is paid is unknown, or if rent is paid less often than monthly. Not affected if signed before 1 May 2026 | Verified |
| R2b | Rent due in advance during the tenancy | Signed on or after 1 May 2026. Excluded: social housing let by a private registered provider, and homelessness lets under Part 7 of the Housing Act 1996 | Red: a term making rent due before the period it covers has no effect; rent falls due on the regular rent day. A tenant choosing to pay early is allowed. Not affected if signed before 1 May 2026 | Guidance found, check Act |
| R3 | Rent asked for, encouraged or accepted before signing | An event, asked of the renter. Signed on or after 1 May 2026 | Red only if the renter confirms it; otherwise Not checked | Guidance found, check Act |
| R4 | Fixed term or end date | Existing tenancy vs new tenancy | Amber: an assured tenancy can no longer have an end date; most existing ones became periodic on 1 May 2026 | Guidance found, check Act |
| R5 | Section 21 or no-fault eviction wording | In-scope tenancy. Ask: was a notice served before 1 May 2026, and did court proceedings start by 31 July 2026? | Red: Section 21 can no longer be used. Amber only if proceedings under a pre-May notice were started by 31 July 2026 | Guidance found, check Act |
| R6 | Rent increase frequency or method | Start date; date of last increase | Red if the clause allows increases more than once a year, in the first year, without Form 4A, or with less than 2 months' notice. Amber if the timing or notice isn’t clear | Verified |
| R7 | Pets | In-scope tenancy | Amber: the tenant can ask in writing; the landlord must reply in writing within 28 days and can't refuse without a fair reason. Never described as unlawful; exceptions to be read in the Act | Guidance found, check Act |
| R8 | Written information | Existing tenancy with a written agreement vs new tenancy or no written agreement | Amber: existing tenants should have had the Information Sheet by 31 May 2026; others must get written key terms | Guidance found, check Act |
| R9 | Deposit | Annual rent; deposit amount | Red if the deposit is over 5 weeks' rent (annual rent under £50,000) or 6 weeks' (£50,000 or more), or if the clause says it won't be protected or gives longer than 30 days. Amber if an amount is unknown or the clause doesn’t mention protection | Verified |
| R10 | Fees and charges | The charge named in the clause | Red if it isn't a permitted payment (for example an admin or cleaning fee). Permitted include rent, capped deposits, a holding deposit up to 1 week's rent, tenant-requested changes (£50 or reasonable costs), early termination costs, and some default fees | Guidance found, check Act |
| R11 | Tenant's notice to leave | In-scope tenancy | Amber if the clause asks for more than 2 months' written notice from the tenant; shorter notice can be agreed in writing | Guidance found, check Act |
| R12 | Rent period longer than a month | Rent frequency | Red: rent periods must be monthly or 28 days or less; a longer period (for example quarterly) has no effect and the tenancy is treated as monthly | Verified |

Every rule record holds: ID, topic, effective from and until, required facts, applicability conditions, source IDs with section numbers, status (draft, verified or paused) and its linked test cases.

Sources so far: the [Commencement No. 2 and Transitional Regulations 2026](https://legislation.gov.uk/uksi/2026/421); [Shelter Legal on rent increases](https://england.shelter.org.uk/professional_resources/legal/costs_of_renting/rents_and_rent_increases/rent_increases_for_assured_tenants/); [GOV.UK rent in advance for tenants](https://www.gov.uk/assured-periodic-tenancies-tenants/rent-in-advance-and-deposits) and [for landlords](https://www.gov.uk/assured-tenancy-agreements-a-guide-for-landlords/rent-in-advance-and-deposits); the Information Sheet and statutory guidance above.

Rent in advance (R2a, R2b, R3) follows the three stages in [section 8 of the Renters' Rights Act 2025](https://www.legislation.gov.uk/ukpga/2025/26/section/8/enacted), which inserts section 4B into the Housing Act 1988, and the [GOV.UK statutory guidance](https://www.gov.uk/government/publications/asking-for-rent-in-advance-guidance-for-local-authorities/asking-for-rent-in-advance-guidance-for-local-authorities): nothing before signing; a capped first payment between signing and the start date; no rent due ahead of its period once the tenancy runs. R2a is Verified; read section 4B again before marking R2b and R3 Verified.

Sources for the other rules, checked 16 December 2026: R1 and R6 from [GOV.UK rent increases guidance](https://www.gov.uk/assured-tenancy-agreements-a-guide-for-landlords/rent-increases) and Regulation 7 of the [2026 transitional regulations](https://legislation.gov.uk/uksi/2026/421); R4, R8 and R11 from the [GOV.UK overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants); R5 from [GOV.UK: notices given before 1 May 2026](https://www.gov.uk/guidance/giving-notice-of-possession-to-tenants-before-1-may-2026); R7 from the [GOV.UK tenant guide on pets](https://www.gov.uk/assured-periodic-tenancies-tenants/if-you-want-a-pet-to-live-with-you); R9 from [GOV.UK deposit protection](https://www.gov.uk/tenancy-deposit-protection) and [Housing Act 2004 section 213](https://www.legislation.gov.uk/ukpga/2004/34/section/213/data.html); R10 from [Tenant Fees Act 2019 Schedule 1](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1) and the [GOV.UK guidance for tenants](https://assets.publishing.service.gov.uk/media/6a4509331c8bd7ce25a5e8b1/Tenant_Fees_Act_-_Tenant_Guidance.pdf); R7 and R12 also from the [Act's explanatory notes](https://www.legislation.gov.uk/ukpga/2025/26/notes/division/7/index.htm). Discrimination stays out of scope: it concerns who gets a tenancy, not usually what the agreement says.

## Labels and statuses

Green is conservative: it means every relevant check passed, not that nothing was found. The rule engine uses Red, Amber and Green inside the code; the renter sees plain labels, each with its own icon.

The rule engine first decides, per rule, whether it **applies**, **does not apply** or is **unknown** (facts missing). The clause then gets one label:

| Engine label | Renter sees | Icon | Meaning | Requires |
| --- | --- | --- | --- | --- |
| Red | Likely not allowed | Octagon with a cross | An applicable, verified rule conflicts with the clause | Rule applies, the AI's quoted words match the clause, and the source quote is verified |
| Amber | Check this | Triangle with an exclamation mark | Needs more information or human review | The missing fact or reason, shown to the renter |
| Green | Looks fine | Circle with a tick | Every supported check that applies to this clause passed | Confirmed facts and verified rules |
| Not affected | No clause tag. The rule shows as “Doesn’t apply”, with the reason, in the report’s list of the 5 rules | Circle with a dash | The relevant rule does not apply to this agreement | Never shown as Looks fine; it is not a statement that the clause is fine |
| Not checked | Not checked | Circle with a dash | No supported rule covers this clause | Never counted as fine |

Every clause also carries an analysis status: **assessed**, **insufficient information**, **unsupported clause**, **extraction failed** or **out of scope**. A failure status is shown as a failure, never as a finding: the clause is listed under Not checked with its reason (extraction failed, not enough information, unsupported or out of scope). A rule that needs a fact the renter marked “Not sure” gives Check this and names the fact (FR-B3).

- Wording says “likely not allowed” or “may no longer apply”, never “illegal”.
- The AI sees only the clause, the confirmed facts and the rule's sources; no open web.
- Labels use text and an icon, not colour alone.
- The verdict card on every report states: information, not legal advice; England only; the date the rules were last checked.

## Non-functional requirements

Each layer is tested on its own, so one blended score can't hide a weak part. Targets are goals to prove, not measured results.

**Evaluation by layer**

| Layer | How it's tested | Target |
| --- | --- | --- |
| Rule engine | Unit tests for every rule and edge case | 100% |
| Fact extraction | Labelled agreements: dates, tenancy type, landlord type | At least 95% per field |
| Clause mapping | Highlight lands on the right text | At least 95% |
| Clause-to-rule matching (AI) | Labelled clauses | At least 90% |
| Citations | Every quote found word for word in its source | 100% |
| Missed relevant clauses (recall) | Share of clauses that trigger a supported rule which the AI found | At least 98%; every miss listed |
| Wrong flags (precision) | Share of the AI's matches that are correct | Tracked and reported; no fixed target for the MVP |
| Redaction | Personal details reaching the AI in test agreements and questions | Zero |
| Retrieval (RAG) | Labelled questions: the right official paragraph is in the top 5 | At least 90% |
| Grounded answers | Claims in answers backed by a cited passage, checked by hand on the question set | At least 95%; no uncited claim shown |
| “Can’t find” replies | Questions with no answer in the sources get the can’t-find reply | At least 95% |
| Prompt injection | Agreements and questions with hidden instructions | Zero labels changed or instructions followed |

**Required test cases:** pre-May 2026 agreement with rent in advance (rule does not apply); post-May 2026 agreement with rent in advance (rule applies); rent review clause; lodger agreement (out of scope); social housing agreement (out of scope); missing signing date (Amber); clause that can't be extracted (extraction failed); ambiguous wording (Amber); weekly rent with more than 28 days asked for before the start date (Red, R2a); a clause making rent payable quarterly in advance during the tenancy (Red, R2b); a tenant who chose to pay early (no finding); a homelessness let (R2a and R2b do not apply, but rent before signing is still banned); a rent review increase in March 2026 followed by a Section 13 notice (52-week wait); "not sure" answered to rent paid before signing (Not checked); a £150 admin fee (Red, R10); a deposit of 6 weeks' rent on annual rent under £50,000 (Red, R9); rent payable quarterly (Red, R12); a clause asking the tenant for 3 months' notice (Amber, R11). Start with 10 synthetic agreements as a regression set and grow it with new templates and wording.

**Privacy**

| Requirement | Behaviour |
| --- | --- |
| PDF storage | Never uploaded or stored: read in the browser; the server receives text and boxes only |
| Agreement text on the server | Held in memory for the request only; never written to disk or the database |
| Questions and chat history | Redacted before AI and embedding calls; chat history kept in memory in the browser tab only, cleared by a reload |
| Application logs | No document text, questions or personal data; IDs, timings and error types only |
| Error reporting | Uploaded content redacted |
| AI provider | Retention and training policy checked; zero retention where offered |
| Abuse | Rate limiting per IP on checks and questions, plus a daily AI spend cap; CORS allows only the UI’s domain |
| File checks | In the browser: PDF signature, 10 MB, 30 pages. On the server: text size limit and 60 s processing limit |
| Before AI calls | Names, addresses, emails, phone numbers and bank details replaced with placeholders; dates and amounts kept |
| Input checks | Form fields checked in the browser (native inputs, regex) and again by the server with strict types, fixed options and length limits |
| Output | Clause text and AI text always shown as plain text, never as HTML |
| Your answers | Kept in this browser tab (sessionStorage), so going offline, or a reload on the questions, Upload or the report, keeps them; never the PDF or its text; cleared when the tab closes, when a new check starts, or on a reload between the fact pages and the end of the check. Sent to the server for each check and never stored there |

The privacy text on Home and Upload says this in plain words: the PDF file never leaves the device, its text and the renter’s answers go to our servers, personal details are removed before any AI sees it, and nothing is stored.

**Other**

- Speed: facts shown within 10 s; full report for a 15-page agreement within 45 s; first words of an answer within 3 s.
- Cost: a cheap model, embeddings and reranking by API, and a daily usage cap.
- Accessibility: WCAG 2.2 AA (see FR-I11); the report and chat work by keyboard and screen reader, and streamed answers are announced politely.
- Mobile: the report uses four tabs (Overview, Findings, Next steps, PDF); “Show in document” opens the PDF tab with a bar back to the finding.

## Tech stack

All parts are settled: a React frontend on Vercel and a Python (FastAPI) backend on Railway, deployed separately. Python was chosen because Presidio runs in the same process, and most backend parts are new code in either language.

| Part | Choice |
| --- | --- |
| Frontend | React, TypeScript and Vite; TanStack Router and TanStack Query; Zustand for app state (check, ask and ui stores) |
| UI | Tailwind CSS v4 with Base UI (@base-ui/react, unstyled accessible parts), clsx, Inter and Source Serif 4 (self-hosted @fontsource), lucide-react icons, react-resizable-panels |
| PDF viewer | pdfjs-dist used directly, with a custom highlight layer; reads text and boxes in the browser; eval support turned off |
| Forms | Native inputs with regex and simple checks for quick feedback; the server checks again |
| API client | openapi-typescript and openapi-fetch, typed from FastAPI’s schema; streams read with fetch |
| Backend | Python 3.12+, uv, FastAPI, Uvicorn, Pydantic v2 and pydantic-settings; CORS allows only the UI’s domain |
| Streaming | Server-sent events (sse-starlette) for audit progress and answers |
| Rule engine | A plain Python module with pytest and Hypothesis tests; no AI inside it |
| PII redaction | Presidio (analyzer and anonymizer) with spaCy en\_core\_web\_sm, plus custom patterns for UK postcodes and sort codes |
| Retrieval (RAG) | Postgres full-text search and pgvector, merged, then a reranker API; approved source versions only |
| Database | Neon Postgres (free plan) with pgvector, via psycopg 3, pgvector-python and plain SQL migrations; holds source passages and embeddings only, no uploads or chats |
| AI | One provider SDK with structured output checked by Pydantic; embeddings by API; zero retention where offered; daily cap |
| Rules and sources | Rules as Python code; approved source snapshots as JSON files in the repo |
| Source monitor | A daily GitHub Action using httpx and selectolax; a change pauses affected rules and opens a pull request |
| Rate limiting | slowapi, per IP |
| Testing | Vitest, Testing Library, MSW, Playwright with axe; pytest and respx; evals as pytest scripts run on demand in GitHub Actions |
| Code quality | Biome for the frontend; ruff and pyright for the backend |
| Hosting | Vercel for the UI, with a preview link per pull request; Railway for the API; Neon (free plan) for Postgres; API Docker image about 250 to 300 MB (multi-stage build, production dependencies only) |
| Repo | Public on GitHub with README, demo GIF and one-command local run (Docker Compose) |

**Removed:** Clerk auth, Stripe, multi-tenancy, multi-file brains, Redis and job queues, GraphRAG, the Hono backend, React Hook Form, Zod, SQLAlchemy and Alembic, LangChain and LlamaIndex, local embedding models.

## Build plan and out of scope

Seven steps, legal foundation first; each ends in a LinkedIn post. Scope is frozen again with Ask a question added: build the viewer well before adding anything.

1. **Legal rule foundation:** start with 5 rules (R1, R2a, R6, R9 and R12), then add R2b, R4 and R10, with their facts, conditions and exceptions, verified against the Act and the commencement regulations, each with unit tests.
2. **PDF extraction:** text, clauses, page positions and boxes, read in the browser with pdf.js, using the coordinate system in FR-C5.
3. **Interactive PDF viewer:** built against mocked findings. This is the first portfolio milestone.
4. **Question pages:** 4 eligibility questions, 3 to 5 fact pages with their PDF sources, and Check your answers.
5. **Connect AI and rule engine:** clause matching, redaction, evidence retrieval, explanations and streamed progress, then the report: verdict, findings, The 5 rules list and next steps.
6. **Ask a question:** load approved sources into pgvector, hybrid search and reranking, and streamed answers with verified citations.
7. **Evaluation and controlled release:** run every eval layer, including the question set, and the edge cases; have the rule table reviewed by a housing-law professional if possible; then invite renters.

**Out of scope for the MVP**

- Scanned or photographed agreements (needs OCR).
- Wales, Scotland and Northern Ireland.
- Lodgers, council and housing association tenancies.
- Accounts, saved reports and saved chat history.
- Answers from general AI knowledge without an official source.
- Legal advice or letters to landlords.
- Sharing the report as a link, a settings page and an About page (its content sits on Home, each finding and the footer).

**Open questions**

- None on scope: it is frozen after v2 with Ask a question added, and new ideas wait for a later version.
- Which AI provider, and the daily budget for the free demo.
- Which embedding model and reranker to use, and their monthly cost.
- Whether a housing adviser can review the rule table before public launch.
