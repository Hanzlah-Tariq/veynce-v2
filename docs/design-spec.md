# Veynce tenancy checker – design spec

Dec 23, 2026 · @hanzlah

## Summary

Veynce v2 is a 16-screen flow that fixes four gaps: an overall verdict, next steps, a clear how-it-works section and status labels that carry meaning. Each screen is designed at 1440 px desktop, 768 px tablet and 390 px mobile, in light and dark mode. The screens are drawn on the [navy design canvas](https://claude.ai/artifact/HG7Jj7DGr6VxDRUjkys1RP), and this spec matches them. If the two ever differ, the navy canvas is right.

Related documents: [requirements (SRS)](https://claude.ai/artifact/CVYPrD3Rd4x5kksmSRwQ5k), [MVP rule specs](https://claude.ai/artifact/PXfW9WT19A2rM4GPXSgjoy), [high-level design](https://claude.ai/artifact/9PTFxK6azch3r142dH467j) and [frontend UI document](https://claude.ai/artifact/48gn8k5bYYvMpxRt7tCNmL).

Key decisions:

- **Own brand, borrowed patterns.** Navy, Inter and serif headings, with no GOV.UK crown, typeface or colours. GOV.UK patterns are reused because they are open and tested with users.
- **Code decides, AI explains.** Rules are applied by code; the AI only finds clauses and explains them. The interface never says “illegal”, “lawyer” or “safe to sign”.
- **One question per page** for eligibility and facts, then a check-your-answers page before the check runs.
- **No modals** except two confirmations: stop the check, and start a new check. On mobile, bottom sheets hold only small supporting content.
- **WCAG 2.2 AA as the floor**, with 44 px tap targets and status never shown by colour alone.

## Fixing the four gaps

Each gap closes with one new component, written by code from the rule results so the AI never sets the verdict.

### 1. Overall verdict at the top of the report

A verdict card sits above the findings. Code picks the sentence from the counts; there is no score or star rating, because a score implies a judgement the five rules cannot make.

| Results | Verdict sentence | Line under it (not signed / signed) | Card style |
| --- | --- | --- | --- |
| 1 or more Likely not allowed | “2 things in this agreement are likely not allowed” | “Raise them with your landlord before you sign. 1 more thing needs checking.” / “These terms may no longer apply. You can raise them with your landlord. 1 more thing needs checking.” | Critical tint, octagon icon, count chips |
| 0 Likely not allowed, 1 or more Check this | “1 thing in this agreement needs checking” | “Ask your landlord about it before you sign.” / “Ask your landlord about it. Your next steps say what to ask.” | Warning tint, triangle icon, count chips |
| All 5 rules Looks fine | “The 5 rules we check look fine” | “7 clauses weren’t checked. Not checked does not mean they are fine. Read them before you sign.” / the same without the last sentence | Success tint, tick icon |
| The rest Looks fine, some didn’t apply | “4 rules look fine. 1 didn’t apply to your agreement.” | As for all fine | Neutral tint, tick icon |
| No rule applied | “None of the 5 rules applied” | “We read all 11 clauses. None is about rent rises, rent in advance, deposits or rent periods. That does not mean the agreement is fine: the other clauses were not checked.” (both) | Neutral tint, dash icon |

Count chips (tap to filter; a chip with 0 is hidden) sit under the first two verdicts only. Every verdict card also shows the file name and clause count, “Rules checked on \[date\]”, the scope line (“We check 5 rules from the Renters’ Rights Act and the Tenant Fees Act. England only.”) and “Information, not legal advice.” Actions: Edit facts, and Print or save as PDF. Sharing the report as a link is not in v2.

### 2. What to do next

“Next steps” is a tab in the report: beside Findings on desktop, and one of four tabs on phones and tablets.

- **Questions for your landlord.** One pre-written, polite question per flagged clause, built from a template per rule. Copy one, copy all, or share by email or WhatsApp. With one question there is a single “Copy question” button; with none, the section is hidden.
- **Key dates.** The earliest date rent can go up, and the deposit protection deadline (the last of the 30 days that start when the deposit is paid). Each known date has an “Add to calendar” link. Before signing, the deposit deadline reads “Within 30 days of paying it” and has no link. The section is hidden when no rule applied.
- **Get help.** Shelter, Citizens Advice and the local council’s private housing team, with what each one helps with.
- **Signed or not.** A new question at the start, “Have you signed this agreement yet?”, switches the copy. Not signed: “Before you sign”, with “Ask your landlord these questions before you sign.” Signed: “What you can do now”, with “You can ask your landlord these questions.” and questions that ask for any extra money back. Signed agreements also get extra fact questions: the signing date, when the deposit was paid, and when and how the rent last went up.

### 3. How it works and your data, without a separate page

There is no About page. The trust content sits where people already look, under the project name only.

- **Home: How it works.** Four numbered steps with no cards: answer 4 questions, choose your agreement, confirm the facts, get your report.
- **Home: Your data.** The browser reads the PDF and the file is never uploaded, but its text and the renter’s answers go to our servers to be checked. Names, addresses and bank details are removed before any AI sees the text. Nothing is stored on our servers, and answers are kept only in this browser tab and deleted when it closes. It sits in the pale-blue privacy panel.
- **Home: What we check.** The 5 rules with their limits, the date they were last checked, and that code decides every result, never the AI. “England only” sits above the headline.
- **Each finding: How we check this.** Expands in place to show the rule, the official source with its link and its last-checked date.
- **Footer.** Home only: Contact, Report a problem, Code on GitHub, and “Information, not legal advice · Not a government service · Free advice from Shelter or Citizens Advice”. Every other screen shows only “Information, not legal advice · Not a government service”.

### 4. Status labels that carry meaning

| Rule engine label | New label | Icon | Meaning |
| --- | --- | --- | --- |
| Red | Likely not allowed | Octagon with a cross | The clause conflicts with a rule we check |
| Amber | Check this | Triangle with an exclamation mark | The clause is unclear or needs a fact we could not confirm |
| Green | Looks fine | Circle with a tick | The clause meets the rule |
| Not checked | Not checked | Circle with a dash | No rule covers this clause |

“Likely” is deliberate: the tool gives information, not a legal ruling.

A rule that does not apply to the agreement gets no clause label. It shows as “Doesn’t apply”, with a one-line reason such as “no clause found” or “signed before 1 May 2026”, in “The 5 rules” card under the findings, which opens with “We checked all 5 rules.” and adds “1 didn’t apply to your agreement.” when that happens. The other rules show “Checked” with the label of their finding.

## Research findings

At least five live tools already check UK tenancy agreements with AI. None of them shows the official source paragraph beside each clause, which is Veynce’s clearest advantage.

### Competitors

| Tool | What it does well | What Veynce takes from it | Gap Veynce fills |
| --- | --- | --- | --- |
| [Contract Lily](https://contractlily.com/) | Verdict at the top; Overview, Findings, Document and Questions tabs; privacy promises next to the upload box | Verdict card, tabbed report on mobile, privacy line at upload | Official source text beside each finding |
| [MyTenancyCheck](https://mytenancycheck.co.uk/) | Questions to ask your landlord, key dates, referrals to Shelter and Citizens Advice | Next steps section and key dates | Free, no paywall, rules checked by code |
| [LeaseScan](https://www.leasescan.io/uk-lease-check) | Names the laws it checks against | Scope stated up front | Shows the clause and the law side by side |
| [Contracticks](https://contracticks.com/) | Plain-English red flags for renters and students | Plain-English titles | Calibrated labels instead of “red flags” |
| [DocRisk](https://docrisk.ai/tenancy-agreement-checker) | Simple upload, then a 3-step explainer | “How it works” as a few short steps | Rule-backed results, not “landlord-favourable language” |

### Trust research

- **Four credibility factors** ([NN/g](https://www.nngroup.com/articles/trustworthy-design/)): design quality, up-front disclosure, comprehensive and current content, and connection to the rest of the web. For Veynce: a calm, polished interface; “free, no account, nothing stored” before upload; the rules-checked date; links to legislation.gov.uk and GOV.UK.
- **Sources next to claims** ([NN/g on explainable AI](https://www.nngroup.com/articles/explainable-ai/)): place each citation beside the sentence it supports so people can verify it in context.
- **Do not overclaim** ([FTC v DoNotPay](https://www.ftc.gov/node/87474)): a “robot lawyer” was fined $193,000 for claims it could not back up. Veynce never compares itself to a lawyer.
- **Renters sign without understanding** ([Citizens Advice](https://www.citizensadvice.org.uk/wales/about-us/about-us1/media/press-releases/rental-roulette-24-million-households-in-england-only-shown-tenancy-agreement-after-putting-down-money-citizens-advice-reveals/)): 51% only saw the agreement after paying money, and 1 in 3 signed without fully understanding it. The design is mobile-first and fast.
- **Plain English** ([Sutton Council](https://www.sutton.gov.uk/w/make-your-content-easy-to-read-1)): the average reading age in London and the UK is 9.

### Pattern guidance used

- **Question pages** ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages)): a back link, a page heading and a continue button on every question page.
- **Check a service is suitable** ([GOV.UK](https://design-system.service.gov.uk/patterns/check-a-service-is-suitable)): ask eligibility questions before any work starts.
- **Focus states** ([GOV.UK](https://design-system.service.gov.uk/get-started/focus-states)): a high-contrast colour plus a thick border, so focus shows on any background.
- **Bottom sheets** ([NN/g](https://www.nngroup.com/articles/bottom-sheet/), [eBay Playbook](https://playbook.ebay.com/design-system/components/bottom-sheet)): fine for small supporting content; never for high-priority decisions, and never one sheet opened from another.
- **Branding outside GOV.UK** ([Service Manual](https://www.gov.uk/service-manual/design/making-your-service-look-like-govuk)): no crown, no GDS Transport, no GOV.UK brand colours, and no suggestion that it is a government site.

## Design tokens

The palette: navy for action and headings, warm off-white for calm, and four status colours that each pair with an icon. Focus is a brighter blue, and pale blue is kept for privacy messages. Every token below is a CSS variable with the same name in the navy canvas stylesheet, so design and code share one source.

### Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--color-brand` | #18305C | #D3DFF6 | Primary buttons, links, logo tile, selected cards, active tab |
| `--color-brand-hover` | #274A86 | #B4C7EC | Hover and pressed on primary buttons |
| `--color-brand-tint` | #EEF2F9 | #1D2A42 | Selected cards and chips, info panels and info banners |
| `--color-on-brand` | #FFFFFF | #0C1424 | Text and icons on a brand fill |
| `--color-bg` | #FBFAF7 | #0B111C | Page background |
| `--color-surface` | #FFFFFF | #121A29 | Header, footer, cards, inputs, sheets |
| `--color-bg-subtle` | #F5F3EE | #1A2436 | Quoted clauses, the area around the PDF page, hover on radio cards |
| `--color-heading` | #18305C | #EEF2FA | Serif headings |
| `--color-text` | #14203A | #EEF2FA | Body text and small headings |
| `--color-text-secondary` | #4B566B | #B3BECF | Hints, metadata |
| `--color-text-muted` | #616B7F | #8D99AE | Placeholders only, never body copy |
| `--color-border` | #E7E4DC | #28354B | Card and divider lines |
| `--color-border-input` | #7D8698 | #7F8BA1 | Input and radio card borders (needs 3:1 against the page) |
| `--color-focus` | #2F6BDE | #9DB8FF | 3 px focus ring on every interactive element |
| `--color-focus-inner` | #FFFFFF | #0B111C | 2 px inner ring that fills the gap between the control and the focus ring |
| `--color-disabled-bg` | #F5F3EE | #1A2436 | Disabled buttons and inputs |
| `--color-disabled-text` | #616B7F | #8D99AE | Text on disabled controls |
| `--color-disabled-border` | #D6D3CB | #434A56 | Border of disabled controls |
| `--color-secure-bg` | #EAF0FA | #17243C | Privacy panels on Home and Upload, nowhere else |
| `--color-secure-line` | #BCCBE6 | #34486D | Border of the privacy panels |
| `--color-secure-edge` | #5F7AB0 | #6F86B5 | Dashed border of the upload drop zone |
| `--color-scrim` | rgba(12,20,38,.55) | rgba(0,0,0,.70) | Layer behind dialogs and bottom sheets |

### Status

Each colour is light mode / dark mode. The background and line tokens add `-bg` and `-line` to the name, for example `--color-status-critical-bg`.

| Token | Text and icon | Background | Line | Icon | Label |
| --- | --- | --- | --- | --- | --- |
| `--color-status-critical` | #B42318 / #FDA29B | #FEF3F2 / #3A1714 | #F4B8B1 / #7A2E27 | Octagon with a cross | Likely not allowed |
| `--color-status-warning` | #93370D / #FEC84B | #FFFAEB / #3A2A0B | #F0C97A / #7A5A12 | Triangle with an exclamation mark | Check this |
| `--color-status-success` | #3B7D23 / #A3D977 | #F1F8EC / #17290F | #B4DA9F / #3E6B22 | Circle with a tick | Looks fine |
| `--color-status-none` | #4B566B / #CFD4DD | #F0EFEB / #282D36 | #D6D3CB / #434A56 | Circle with a dash | Not checked |

Form errors and the destructive button use the critical set. Text on a solid status fill uses `--color-on-critical`, `--color-on-warning`, `--color-on-success` or `--color-on-none`: #FFFFFF in light mode, #0C1424 in dark. Only the destructive button needs one today.

Every text and background pair used on the screens passes WCAG AA in both modes: at least 4.5:1 for text, and 3:1 for icons, input borders and focus rings. The tightest are “Looks fine” text on its tint (4.68:1) and input borders on the page (3.51:1). Check any new pair before using it.

### PDF page

The page stays white in both modes, so these values do not change with the theme.

| Token | Value | Use |
| --- | --- | --- |
| `--color-paper` | #FFFFFF | The page |
| `--color-paper-text` | #14203A | Text on the page |
| `--color-paper-muted` | #616B7F | Clauses the 5 rules do not cover |
| `--color-paper-active` | #18305C | 2 px outline round the clause in view; dashed round the clause being read |

Each highlight is a tint with a 2 px line under the words, and a small label above the clause that gives the status and a short topic: Deposit, Rent in advance, Rent increase or Rent period. The “Not checked” label has no highlight.

| Highlight | Tint | Line (adds `-line`) | Label text / background |
| --- | --- | --- | --- |
| `--color-highlight-critical` | rgba(217,45,32,.16) | #D92D20 | `--color-paper-critical` #B42318 / #FEF3F2 |
| `--color-highlight-warning` | rgba(247,144,9,.20) | #B54708 | `--color-paper-warning` #93370D / #FFFAEB |
| `--color-highlight-success` | rgba(59,125,35,.14) | #3B7D23 | `--color-paper-success` #3B7D23 / #F1F8EC |
| `--color-highlight-found` (“Found here”) | rgba(47,107,222,.13) | #2F6BDE | `--color-paper-active` on the tint |
| Not checked | none | none | `--color-paper-none` #4B566B / #F0EFEB |

The stylesheet also defines `--color-paper-frame` (#E7E4DC light, #28354B dark). No screen uses it yet: the area around the page is `--color-bg-subtle`.

### Dark mode

Every token above has a dark value, and all 16 screens are drawn in both modes at all three widths. The extra frames for problem states are drawn in light mode only and use the same tokens.

In dark mode the primary button is pale blue (#D3DFF6) with #0C1424 text. The PDF page stays white inside a dim frame, so the agreement still reads like paper.

### Typography

Source Serif 4 for the large headings and for quoted text. Inter for everything else: small headings, buttons, labels and body. Quotes from the agreement sit in a tinted box and quotes from the law sit in the Official source box, so “your contract” and “the law” still look different from the app’s own words. Money and dates use tabular figures.

The style names match the class names on the canvas. Sizes are size/line in px.

| Style | Font | Desktop and tablet | Phone (600 px and under) | Weight |
| --- | --- | --- | --- | --- |
| `display` | Source Serif 4 | 46/52 | 34/40 | 500, letter spacing −0.018em |
| `h1` | Source Serif 4 | 34/42 | 28/34 | 500, letter spacing −0.014em |
| `h2` | Source Serif 4 | 28/36 | 25/32 | 500, letter spacing −0.01em |
| `verdict-title` | Source Serif 4 | 24/32 | 20/28 | 500 |
| `h3` | Inter | 20/28 | 19/28 | 600 |
| `finding-title` | Inter | 18/24 | 18/24 | 600 |
| `lead` | Inter | 18/28 | 16/24 | 400 |
| `body` | Inter | 16/24 | 16/24 | 400 |
| `small` | Inter | 14/20 | 14/20 | 400 or 500 |
| `caption` | Inter | 13/18 | 13/18 | 500, metadata only |
| `quote` | Source Serif 4 | 17/28 | 16/26 | 400 |

`display`, `h1`, `h2` and `verdict-title` use `--color-heading`. `h3` and `finding-title` use `--color-text`.

Load Source Serif 4 with its optical size axis, so the large headings are drawn finer than the quotes. In npm that is `@fontsource-variable/source-serif-4/opsz.css`; the package’s default file leaves the axis out.

Inputs never go below 16 px on mobile, so phones do not zoom in when a field is tapped. Reading width stays at or under 680 px.

### Space, shape and depth

| Group | Values |
| --- | --- |
| Space | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 |
| Radius | 4 tags, 8 buttons and inputs, 12 cards, 16 sheets, full for chips |
| Border width | 1 default, 2 inputs and selected cards, 3 focus |
| Flat | No shadow, for most surfaces |
| `--shadow-elevation-1` | Light `0 1px 2px rgba(24,48,92,.06)`, dark `0 1px 2px rgba(0,0,0,.4)`, for the selected finding card |
| `--shadow-elevation-2` | Light `0 1px 2px rgba(24,48,92,.05), 0 12px 32px rgba(24,48,92,.10)`, dark `0 4px 12px rgba(0,0,0,.5)`, for sticky bars, sheets, dialogs, the toast and the example finding on Home |
| `--shadow-paper` | `0 1px 3px rgba(24,48,92,.12)` in both modes, for the PDF page |
| Layer order | `--z-sticky` 20, `--z-tabs` 30, `--z-header` 40, `--z-skip-link` 50, `--z-overlay` 60, `--z-toast` 70 |
| Motion | 150 ms hover, 200 ms open and close, 300 ms sheets and header; ease-out; off when reduced motion is on |

### Layout and breakpoints

| Breakpoint | Width | Grid |
| --- | --- | --- |
| Mobile | 390 | 4 columns, 16 margin, 16 gutter |
| Tablet | 768 | 8 columns, 32 margin, 24 gutter |
| Laptop | 1024 | 12 columns, 32 margin, 24 gutter |
| Desktop | 1440 | 12 columns, 1200 max width including a 32 margin each side, 24 gutter |

The report on desktop is two panes: findings 5 columns, PDF 7 columns. Below 1024 it becomes tabs. Ask with an agreement is the other way round: answers 7 columns, the highlighted clause 5.

The layout changes at two widths. At 1023 px and under, the two-pane screens become one column and use the phone structure. At 600 px and under, the phone type sizes and the 16 px margin apply, and the main button on the question pages, Upload and Check your answers becomes a full-width bar that sticks to the bottom.

## Components and states

Twenty-five components cover all 16 screens. The States page of the navy canvas draws the shared ones in light and dark mode with their states; the rest are drawn on their own screens. “No change” means the state looks the same as the default, so nothing is left to guess.

| Component | Variants | States |
| --- | --- | --- |
| Button | Primary, secondary, tertiary (text), destructive; large 48 px and medium 44 px | Default, hover, focus, pressed, disabled, loading |
| Link | Inline, standalone with arrow, back link | Default, hover (thicker underline), focus, visited (no change) |
| Text input | Text, money (£ prefix), with hint | Default, focus, filled, error, disabled (when “I’m not sure” is ticked); hover no change |
| Date input | Day, month, year in three fields | Default, focus, error (whole group or one field), disabled (when “I’m not sure of this date” is ticked) |
| Radio and checkbox | Large radio cards for the questions; 24 px checkbox for “I’m not sure” | Default, hover, focus, selected, selected and hovered, error |
| File upload | Drop zone (desktop), button (phones and tablets), file card with Replace | Empty, drag over, file error, file chosen, reading, done (clauses found), reading error or daily limit, privacy failure |
| Status tag | Likely not allowed, Check this, Looks fine, Not checked; a neutral “Being re-checked” tag beside it while guidance is re-checked | Static only, never focusable |
| Count chip | One per status; hidden at 0 | Default, focus, selected (filter on); hover no change |
| Verdict card | Critical, warning, all fine, some didn’t apply, none applied | Static, with actions; holds the “rules out of date” banner when it applies |
| Finding card | Collapsed in a list, expanded detail | Default, hover (darker border), focus, selected (linked to the PDF), being re-checked |
| Source block | Law or government guidance, with the quote and its link | Default, link hover, focus |
| Calculation table | Rent, limit, difference rows | Over the limit (critical total), under the limit (success total) |
| Clause highlight | Over the PDF: critical, warning, success, and “Found here” on the fact questions | Default, active (outlined, scrolled to), being read (dashed outline, on Checking) |
| PDF viewer | Desktop pane; PDF tab on phones and tablets | Loading, page, zoom, highlight focused |
| Tabs | Phones and tablets: Overview, Findings (3), Next steps, PDF. Desktop, in the left pane: Findings (3), Next steps | Default, focus (on phones and tablets the ring sits inside the tab), selected; hover no change |
| Banner | Info (example report, nothing was uploaded, guidance changed in an answer); warning (rules out of date, guidance being re-checked) | Static, never dismissible |
| Step progress | “Step 2 of 4: Your agreement” (stages: Quick questions, Your agreement, Check the facts), text only with no bar | Static |
| Summary list | Check your answers rows with Change links | Default, link hover, focus |
| Chat message | User question, AI answer with steps, sources, Stop | Streaming, done, stopped, error, removed (a quote could not be confirmed), not found, out of scope, guidance changed, daily limit |
| Header and footer | Desktop, mobile with menu; full footer on Home, one-line footer elsewhere | Menu open and closed; light and dark toggle; sticky on desktop, hides on scroll down on phones |
| Rules list | “The 5 rules” card, one row per rule: Checked with the label of its finding, or Doesn’t apply with the reason | Static |
| Confirmation dialog | Stop the check?, Start a new check? | Open, closed; focus moves in and returns |
| Bottom sheet | “Found in your agreement” on the fact questions, phones and tablets | Open, closed; focus moves in and returns |
| Privacy panel | Pale-blue panel: Your data on Home, the privacy message on Upload | Static |
| Switch | Dark mode in the phone menu | Off, on, focus |

Also drawn: skeleton loaders for the findings list and the PDF page, empty states, the “You are offline” card with Try again, and the “Copied” toast (the only toast, 4 seconds, announced to screen readers).

### How each state looks

These come from the navy canvas stylesheet. Colour names are the tokens above without `--color-`. Every element takes the same focus style: a 3 px `focus` ring, 2 px away, with a 2 px `focus-inner` ring in the gap.

| Element | Default | Other states |
| --- | --- | --- |
| Primary button | `brand` fill, `on-brand` text, radius 8 | Hover: `brand-hover` fill. Pressed: the same, moved down 1 px |
| Secondary button | `surface` fill, 2 px `brand` border, `brand` text | Hover: `brand-tint` fill. Pressed: the same, moved down 1 px |
| Tertiary button | No fill, underlined `brand` text | Hover: no change. Pressed: moved down 1 px |
| Destructive button | `status-critical` fill, `on-critical` text | Hover: no change. Pressed: moved down 1 px |
| Any button | As above | Disabled: `disabled-bg`, `disabled-text` and `disabled-border`. Loading: a 16 px spinner in the text colour, before the label |
| Link | `brand` text, 1 px underline | Hover: 3 px underline. Visited: no change |
| Header link and icon button | `text`, 44 px high, radius 8; the icon button has a 1 px `border` border | Hover: `bg-subtle` fill. Current page: `brand` text with a 2 px underline |
| Radio card | `surface` fill, 1 px `border-input` border, radius 12, 60 px high (52 px for the rent options) | Hover: `text-secondary` border, `bg-subtle` fill. Selected: 2 px `brand` border, `brand-tint` fill, `brand` dot. Selected and hovered: `brand-hover` border |
| Text, money and date input | 48 px high, 2 px `border-input` border, radius 8, 18/24 text | Error: `status-critical` border, message above the field, 4 px `status-critical` line on the left of the group. Disabled: the disabled tokens |
| Checkbox | 24 px, native, `brand` accent | Checked: `brand` fill with a tick |
| Drop zone | `surface` fill, 2 px dashed `secure-edge` border, radius 12, “Drag your PDF here” | Drag over: `brand` border, `brand-tint` fill, “Drop your PDF here”. Error: message above, 4 px `status-critical` line on the left |
| Count chip | `surface` fill, 1 px `border` border, full radius | Selected: 2 px `brand` border, `brand-tint` fill |
| Tab | `text-secondary`, weight 600 | Selected: `brand` text with a 3 px `brand` underline |
| Finding card | `surface` fill, 1 px `border` border, radius 12 | Hover: `border-input` border. Selected: 2 px `brand` border with `--shadow-elevation-1` |
| Verdict card | Status background, 1 px border in its line colour, radius 12 | Critical, warning, success, or none for “some didn’t apply” and “none applied” |
| Banner | Info: `brand-tint` fill | Warning: `status-warning-bg` fill, `status-warning-line` border |
| Privacy panel | `secure-bg` fill, 1 px `secure-line` border, radius 12 | None |
| Check steps | Waiting: empty circle in `border-input` | Active: spinner, `brand-tint` ring with a `brand` top. Done: tick in `status-success`. Stopped: pause icon in `text-secondary` |
| Progress bar | 8 px, `bg-subtle` track, `brand` fill | Stopped offline: stays where it was |
| Skeleton | `bg-subtle` blocks, radius 6 | On the white PDF page: `paper-none-bg` |
| Chat | Question: `brand` bubble, `on-brand` text. Answer: `surface` card, `border` border | Streaming: a `brand` cursor after the last word, and Stop answering |
| Switch | 52 × 32 px, `bg-subtle` track, `text-secondary` knob | On: `brand` track, `on-brand` knob |
| Toast | `text` fill, `surface` text, radius 8, 96 px from the bottom | Gone after 4 seconds |
| Dialog | `surface` card up to 440 px wide, radius 12, `--shadow-elevation-2`, over the `scrim` | Dark mode adds a 1 px `border` border |
| Bottom sheet | `surface`, full width, top corners radius 16, `--shadow-elevation-2`, over the `scrim` | Dark mode adds a 1 px `border` border |

## Screens: desktop and mobile

The flow has 16 screens. Two are templates used several times: the eligibility question (4 questions) and the fact question (3 pages, up to 5 if signed). Each screen is drawn at 1440, 768 and 390 px, in light and dark mode.

*Diagram: Rules run only after the renter confirms the facts (screen flow · 13 steps, 1 decision)*

+ Home
+ Eligibility · 4 questions
+ For you?
+ Upload · then reading
+ Checking
+ Not suitable
+ Fact questions · 3 to 5 pages
+ Check answers
+ Report (highlighted) · verdict on top
+ Findings · and detail
+ Next steps
+ Document
+ Ask a question
+ Home → Eligibility
+ Eligibility → For you?
+ For you? → Upload: yes
+ For you? → Not suitable: no
+ Upload → Fact questions
+ Fact questions → Check answers
+ Check answers → Checking
+ Checking → Report
+ Report → Findings, Next steps, Document, Ask a question

Problem states appear in place on the screens where they happen. These have their own frames in the rows below the main flow: no answer chosen, a wrong date, a scanned PDF, the privacy failure, offline during the check, and on the report the example, rules out of date, guidance changed, no rule applied, after a reload, and Start a new check. The rest are options in each screen’s Tweaks panel on the canvas. There is also a States page, and a print view with the verdict, every finding in full, The 5 rules, the clauses not checked, the landlord questions, key dates and help. Ask a question is also reachable from Home, without an agreement.

| # | Screen | Desktop (1440) | Mobile (390) |
| --- | --- | --- | --- |
| 1 | Home | Two columns: headline, Start your check, “See an example report”, “Free · No account · About 2 minutes” and the privacy line on the left; a real example finding on the right (clause 4.1 highlighted, the result with its numbers, the quoted law). Below: How it works in 4 steps, What we check (5 rules) with Your data beside it, footer. | Headline, then Start your check on the first screen. Example report link and the privacy line under it. Then the example finding and the sections, stacked. |
| 2 | Eligibility question (England, landlord type, main home, signed yet) | Centred 680 px column. Back link, “Step 1 of 4”, the question as the page heading, large radio cards, Continue. | Same order. Continue sticks to the bottom above the safe area. |
| 3 | Not suitable | Says which answer ruled it out and why, or quotes the words in the agreement that show it. Links to free advice, including services for Wales, Scotland and Northern Ireland. “Change my answer”, or “Choose a different PDF” when the agreement ruled it out. | Same, with the help links as full-width cards. |
| 4 | Upload | Drop zone, then a file card with name, pages and size, and a Replace link. Pale-blue privacy panel. Primary button “Read my agreement”. It starts a short “Reading your agreement” state (text read, personal details hidden, clauses found), then “Check the facts we found”. No rule runs yet. | The button opens the file picker. File card and primary button below. |
| 5 | Fact question (dates, rent, deposit; if signed, last rent rise and how): 3 pages, up to 5 if signed | One question per page with the PDF page beside it, the found value highlighted. “Found on page 2”. “Not sure” on every question. | Question first. “Found on page 2 · Preview” opens a small bottom sheet with the clause text. |
| 6 | Check your answers | Summary list in two groups (About you, Your agreement), a Change link per row, then “Get my report”, which starts the check. | Same list, each row stacked: label, value, Change. |
| 7 | Checking | Runs after Check your answers. Left: steps (agreement read, answers confirmed, rules checked, sources matched) and findings appearing live. Right: the PDF page being read. Stop check opens a confirmation. Going offline stops the check and offers Try again. | Steps and live findings only, no PDF. Stop check as a text button. |
| 8 | Report overview | “Ask about this agreement” at the top right. Full-width verdict card: sentence, count chips, rules-checked date, scope line, Edit facts, Print or save as PDF. Below it, two tabs in the left pane: Findings (3) and Next steps. Under the findings: the Not checked card, The 5 rules card, then a “Your next steps are ready” card that opens Next steps. | Tabs under the header: Overview, Findings, Next steps, PDF. Overview holds the verdict card and the first 3 findings. |
| 9 | Findings | Left pane (5 columns): findings grouped by status, most serious first. Right pane (7 columns): the PDF, sticky, scrolled to the selected clause. | Findings tab: a list of finding cards, filterable by the count chips. |
| 10 | Finding detail | Opens inline in the left pane, with an “All findings” link back: your clause (serif quote), why, the calculation, the official source with link, the question to ask, “How we check this”. | A full page, not a sheet. “All findings” at the top, “Show in document” under the clause, Previous and Next buttons at the bottom. |
| 11 | Document | The right pane, with zoom, page count and coloured clause highlights that match each status. | PDF tab, full width. A sticky bar at the bottom shows the current finding with Back to finding, and the page and zoom controls. |
| 12 | Next steps | The second tab in the left pane, beside Findings. Questions for your landlord (copy one, copy all, email, WhatsApp), key dates with Add to calendar for known dates, where to get help. | Next steps tab, the same three blocks stacked. |
| 13 | Ask a question | Its own page, with Back to your report. The same page works without an agreement, marked “Official sources only”. Suggested questions as chips. Input pinned to the bottom. | Full page from a persistent “Ask about this agreement” button. Suggested questions above the input. |
| 14 | Answer | Steps shown, then the answer with numbered sources beside the claims, status tag, “Show in document”, Copy. Stop while streaming. The clause it talks about is highlighted in a pane on the right; without an agreement there is no pane, tag or “Show in document”. | Same, single column. Sources as cards under the answer. |
| 15 | Report a problem | Asks what went wrong and on which page, without agreement text or personal details, then Email us. Linked from the Home footer and from the privacy failure. | Same. |
| 16 | Page not found | Plain message and links to Home and the example report. | Same. |

Tablet frames (768 px) use the mobile structure with more room: question pages keep the 680 px column, the report keeps its four tabs, and Ask is one column without the clause pane.

## Content and voice

Write like a calm, informed friend: short sentences, everyday words, no blame. Aim for a reading age of 9 to 11.

- **Lead with the answer.** “Your deposit is £115.39 over the limit”, not “We analysed clause 4.1 and found”.
- **Never overclaim.** No “illegal”, “lawyer”, “guaranteed” or “safe to sign”. Use “likely not allowed” and “information, not legal advice”.
- **Be exact about privacy.** The PDF file never leaves the device, but its text and the renter’s answers go to our servers. Always say both.
- **Say what we did not check.** “Not checked” never means fine, and the report says so.
- **Buttons start with a verb** and name the result: “Read my agreement”, “Copy question”, “Get my report”.
- **Errors say what happened, why, and what to do**, and never blame the renter.
- **Numbers stay exact.** Pounds and pence, real dates (“1 March 2027”), no rounding in calculations.
- **Terms explained once**, inline: “Form 4A (the official form for a rent increase)”.
- **Legal text stays separate.** Quotes from the agreement and the law always sit in the serif quote style with their source.

## Accessibility checklist

Every screen meets WCAG 2.2 AA before release. Tick each item when the screen is built.

- [ ] Text contrast 4.5:1; icons, input borders and focus rings 3:1
- [ ] Status shown by label and icon, never by colour alone
- [ ] Tap and click targets 44 × 44 px (24 px is the legal minimum)
- [ ] Visible focus on every interactive element, never hidden behind a sticky bar
- [ ] Logical heading order on every screen, one H1 per page
- [ ] Skip link to main content on every page
- [ ] Each form field has a visible label; hints and errors linked to the field
- [ ] Error summary at the top of a page that links to each wrong field
- [ ] Date input accepts typing; no date picker is required
- [ ] Streaming answers announced politely to screen readers, with a Stop button
- [ ] PDF highlights also listed as text, so the findings work without the PDF
- [ ] Pages reflow at 320 px wide and 200% zoom without sideways scrolling
- [ ] Motion turns off when reduced motion is set
- [ ] Nothing depends on drag; the drop zone also has a button

## Logo

The logo is the letter V drawn as a tick, in a rounded square, next to the name “Veynce”. It says the name and “checked” in one stroke, stays sharp at 16 px, and uses no legal or government symbols.

### Parts

- **Symbol:** a 32 × 32 rounded square (corner radius 8) holding one V-tick stroke, 3.6 units thick with round ends. The left arm runs from (8.5, 10.5) to (14.5, 23), the right arm up to (24, 8.5).
- **Name:** “Veynce” in Inter Bold, 18 px in the header, capital V only.
- **Descriptor:** “Tenancy checker” sits beside the logo as plain text, after a thin divider. It is not part of the logo and is hidden on phones.
- The symbol and name always appear together in the header. The symbol appears alone only as the browser icon and app icon, where the page title or app name shows the name.

### Colours

| Version | Symbol tile | V-tick | Name |
| --- | --- | --- | --- |
| Light mode | #18305C (brand navy) | #FFFFFF | #14203A |
| Dark mode | #D3DFF6 (pale blue) | #0C1424 | #EEF2FA |
| One colour on white | #000000 | knocked out (white) | #000000 |
| One colour on black | #FFFFFF | knocked out (black) | #FFFFFF |

In the code the tile uses `--color-brand`, the tick uses `--color-on-brand` and the name uses `--color-text`, so the logo follows the theme toggle by itself.

### Icon files

| File | Size | Notes |
| --- | --- | --- |
| favicon.svg | any | the tile with rounded corners |
| favicon.ico | 32 × 32 | fallback for older browsers |
| apple-touch-icon.png | 180 × 180 | solid navy background, square corners; iOS rounds them |
| icon-192.png, icon-512.png | 192, 512 | maskable: full-bleed navy, V-tick inside the inner 80% so Android can crop to any shape |

### Rules

- Clear space around the logo: at least half the symbol’s width on every side.
- Smallest sizes: 16 px for the symbol, 24 px tile when the name is next to it.
- Never: a crown, GOV.UK colours or fonts, scales of justice, gavels or pillars; never stretch, rotate, outline or recolour it.
- Never place the logo next to a finding or status badge, so its tick is not read as “Looks fine”.
- The logo is a link to Home. The symbol is hidden from screen readers; the link reads “Veynce”.

The three options compared are on the Logo options page of the design canvas. This follows guidance on [legal-brand clichés](https://jdsupra.com/legalnews/law-firm-logos-four-key-considerations-8239925), [non-GOV.UK services](https://design-system.service.gov.uk/components/generic-header/), [logo contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [maskable icons](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Define_app_icons).

## Header, footer and disclaimer

The header stays reachable on every screen, while the footer and disclaimer stay small so nothing scrolls sideways at 320 px.

### Sticky header

| Screen | Header behaviour |
| --- | --- |
| Desktop, 1024 px wide and up | Always at the top: 68 px, solid background, bottom border |
| Phone and tablet, under 1024 px | Hides on scroll down, comes back on scroll up with a 0.3 s slide; comes back when keyboard focus enters it |
| Short screens, 500 px tall or less (phone on its side, 400% zoom) | Not sticky; scrolls away with the page. The report tabs and the bottom bars do the same |

- Report on phones: the section tabs stick under the header and move to the top when the header hides.
- Report on desktop: the PDF viewer sticks 84 px from the top, below the header.
- Focus is never hidden behind the header: the page keeps 84 px of scroll padding at the top, 124 px on the phone report where the tabs stick too, and the height of any sticky bar at the bottom (WCAG 2.2, 2.4.11 Focus Not Obscured).
- No slide for people who turn off animations.

This follows [NN/g’s sticky header guidance](https://www.nngroup.com/articles/sticky-headers/) (small, opaque, hide-on-scroll on mobile), the [W3C focus rule](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured.html) and [GOV.UK’s sticky element testing](https://technology.blog.gov.uk/2018/05/21/sticky-elements-functionality-and-accessibility-testing/).

### Footer and disclaimer

- Home: full footer with Contact, Report a problem, Code on GitHub and the line “Information, not legal advice · Not a government service · Free advice from Shelter or Citizens Advice”, with both names as links.
- Every other screen: only “Information, not legal advice · Not a government service”, centred and wrapping on phones.
- The disclaimer appears in 3 places only: under the report verdict, under the Ask box, and in the footer.
- Every screen works at 320 px wide with no sideways scroll (WCAG 1.4.10 Reflow).

## Decisions

All decisions are made, and the spec is final for the MVP: 16 screens.

Decided:

- **Colour and type:** navy (#18305C) with Source Serif 4 headings. It replaced a green brand, which sat too close to the “Looks fine” green.
- **Focus:** a blue ring, #2F6BDE in light mode and #9DB8FF in dark, with a 2 px inner ring (#FFFFFF, or #0B111C in dark). Not yellow, and not navy, because selected cards already have a navy border.
- **Dark mode:** designed now, alongside light. It follows the device setting, with a simple light and dark toggle in the header.
- **“Have you signed this agreement yet?”:** eligibility question 4, before upload, because the advice changes with the answer. It can be changed later from Edit facts.
- **Example report:** the current sample agreement (deposit over the limit, too much rent in advance, unclear rent increase). “See an example report” on Home opens the report screens filled with it.
- **Share:** no report link in v2. Print or save as PDF only.
- **Tablet:** 768 px frames are drawn.
- **About page:** none. Its content moves to Home, each finding and the footer, under the project name only.
- **Header:** sticky on every screen; on phones it hides while scrolling down.
- **Footer:** full on Home only; one line everywhere else. The disclaimer shows in 3 places, not on every block.
- **Logo:** Option 1, the V drawn as a tick, next to the name “Veynce”. Chosen over a highlighted-clause page and a page with a tick.
- Screen order: Upload, Fact questions, Check your answers, then Checking. Rules run only on confirmed facts; Upload shows a short “Reading your agreement” wait.
- Rules that don’t apply: no clause label; shown as “Doesn’t apply” with the reason in The 5 rules list on the report.
- Screen 15 is Report a problem, its own page. Problem states are states of the screens where they happen.
- Not checked clauses: a count chip and a “Show the 7 clauses” link filter the findings to them; no fold-away section.
- After a reload on the report: “Your answers are still here”, then the renter chooses the PDF again and the check runs with the saved answers. A reload on the fact pages, Check your answers or Checking starts everything again from the first question (MVP).

Out of scope for the MVP:

- A settings page
- Accounts and sign-in
- Sharing the report as a link
- An About page

## Sources

- [Contract Lily](https://contractlily.com/)
- [MyTenancyCheck](https://mytenancycheck.co.uk/)
- [LeaseScan UK tenancy review](https://www.leasescan.io/uk-lease-check)
- [Contracticks](https://contracticks.com/)
- [DocRisk tenancy agreement checker](https://docrisk.ai/tenancy-agreement-checker)
- [NN/g: Trustworthiness in web design](https://www.nngroup.com/articles/trustworthy-design/)
- [NN/g: Explainable AI in chat interfaces](https://www.nngroup.com/articles/explainable-ai/)
- [NN/g: Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/)
- [eBay Playbook: Bottom sheet](https://playbook.ebay.com/design-system/components/bottom-sheet)
- [FTC: DoNotPay final order](https://www.ftc.gov/node/87474)
- [Citizens Advice: Rental roulette](https://www.citizensadvice.org.uk/wales/about-us/about-us1/media/press-releases/rental-roulette-24-million-households-in-england-only-shown-tenancy-agreement-after-putting-down-money-citizens-advice-reveals/)
- [Sutton Council: Make your content easy to read](https://www.sutton.gov.uk/w/make-your-content-easy-to-read-1)
- [GOV.UK Service Manual: Making your service look like GOV.UK](https://www.gov.uk/service-manual/design/making-your-service-look-like-govuk)
- [GOV.UK Design System: Question pages](https://design-system.service.gov.uk/patterns/question-pages)
- [GOV.UK Design System: Check a service is suitable](https://design-system.service.gov.uk/patterns/check-a-service-is-suitable)
- [GOV.UK Design System: Focus states](https://design-system.service.gov.uk/get-started/focus-states)
- [W3C: What’s new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [GOV.UK: Renters’ Rights Act overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants)
