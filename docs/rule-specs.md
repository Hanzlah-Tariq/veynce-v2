# Tenancy checker – MVP rule specs

Dec 23, 2026 · @hanzlah

Eight rules are specified. The MVP ships the five with no open questions: R1, R2a, R6, R9 and R12. R2b, R4 and R10 follow in the next release. The five MVP rules were checked against legislation.gov.uk and GOV.UK on 17 December 2026 (re-checked on 20 and 23 December 2026) and are marked verified; the later rules stay “Guidance found, check Act”. The rules apply to England only. This is not legal advice, and a housing adviser review is still planned.

## How each spec works

Every rule has the same seven parts, so it maps straight to one Python module and one test file.

- **Applies to:** which tenancies the rule covers. Every rule first needs the eligibility check to pass: England, private landlord, assured tenancy.
- **Facts:** the confirmed facts and event answers it reads. If the agreement isn’t signed yet, code uses today’s date as the signing date, and Check your answers says so.
- **Clause signal:** what the AI looks for when matching a clause to this rule. The AI only matches; it never decides.
- **Decision:** checks run in order, and the first match sets the label. A needed fact the renter marked “Not sure” gives Amber, and the message names it.
- **Renter message:** the plain-English reason, shown under Why on the card. The AI writes that explanation from the rule engine’s result (FR-D2 in the SRS), and it must say what this message says. The title, summary, What to do and landlord question follow the samples on the [navy design canvas](https://claude.ai/artifact/HG7Jj7DGr6VxDRUjkys1RP).
- **Source:** the official paragraph pinned to the rule.
- **Tests:** inputs and the expected label; each row becomes a pytest case.

Labels in code, with what the renter sees: Red, shown as Likely not allowed (the clause conflicts with the law); Amber, shown as Check this (needs attention or a fact is missing); Green, shown as Looks fine (all checks passed); Not affected (the rule doesn’t apply to this tenancy), shown with no clause label; Not checked (outside the rule list). Each rule also returns its line for the report’s list of the 5 rules: “Checked” with the label of its finding, or “Doesn’t apply” with a one-line reason, such as “no clause found” (no clause of that kind) or “signed before 1 May 2026” (the rule doesn’t cover the tenancy).

Rule names the renter sees, on Home and in the report: Rent review clauses (R1), Rent before you move in (R2a), How rent can go up (R6), Deposit limit (R9) and Rent period (R12). The label above a clause in the PDF uses a shorter topic: Rent in advance (R2a), Rent increase (R6), Deposit (R9) and Rent period (R12). The canvas doesn’t draw one for R1, so use its full name.

## R1 Rent review clauses (MVP)

From 1 May 2026 a clause that sets its own way of raising rent no longer works; rent can only go up through the Form 4A process.

**Verified 20** **Dec 2026:** section 13(4A) of the Housing Act 1988, as amended, says rent can only rise by a section 13 notice (or a lower rent agreed after one), a tribunal decision, or a written agreement after a tribunal decision for less than the tribunal’s rent; any other provision for an increase “is of no effect”. Section 13 doesn’t cover social housing let by a private registered provider, which the eligibility check already excludes. [Schedule 6 paragraph 6](https://www.legislation.gov.uk/ukpga/2025/26/schedule/6) of the 2025 Act saves only increases made under such a clause before 1 May 2026. [Section 13](https://www.legislation.gov.uk/ukpga/1988/50/section/13)

- **Applies to:** every eligible tenancy, whenever it was signed, because existing tenancies moved to the new system on 1 May 2026.
- **Facts:** date the last increase took effect, and how (Form 4, Form 4A, this clause, or not sure). Optional; it only changes the message.
- **Clause signal:** any clause that lets the rent go up: a fixed percentage or amount, a link to CPI or RPI, stepped rents, “the landlord may review the rent”, “by giving notice” or “by agreement”.
- **Decision:**
  1. The clause only refers to the legal process (section 13 or Form 4A) → **Green**.
  2. The clause sets its own way of raising rent (an amount, a formula, a letter, or agreement alone) → **Red**.
  3. The clause lets the rent go up but doesn’t say how, or doesn’t name Form 4A or section 13 → **Amber**.
- **Renter message (Red):** “This clause can’t be used to raise your rent any more. Your landlord can only increase rent once a year, using Form 4A with at least 2 months’ notice.” If the last increase date is known and it was made by Form 4, Form 4A, or this clause before 1 May 2026, add “The next increase can’t take effect before \[the first rent day at least 52 weeks after it\]”.
- **Overlap with R6:** both rules can match the same clause. If either gives Likely not allowed or Check this, show one card: the more serious label, or R6’s if they are equal. If both look fine, show both. The 5 rules list always shows each rule’s own label.
- **Source:** [GOV.UK rent increases guidance](https://www.gov.uk/assured-tenancy-agreements-a-guide-for-landlords/rent-increases), paragraphs on increases agreed before 1 May 2026; [Regulation 7, 2026 transitional regulations](https://legislation.gov.uk/uksi/2026/421) (52 weeks after a rent review clause increase made before 1 May 2026); [Housing Act 1988, section 13(4A)](https://www.legislation.gov.uk/ukpga/1988/50/section/13); [Renters’ Rights Act 2025, Schedule 6, paragraph 6](https://www.legislation.gov.uk/ukpga/2025/26/schedule/6).
- **Settled:** [section 13(2)(c) and (3A)](https://www.legislation.gov.uk/ukpga/1988/50/section/13) of the Housing Act 1988 count 52 weeks from the last increase made by section 13 notice or tribunal decision (53 weeks in the catch-up case in section 13(3B)), and [regulation 7 of SI 2026/421](https://www.legislation.gov.uk/uksi/2026/421/regulation/7/made) counts 52 weeks from a rent review clause increase made before 1 May 2026, and Citizens Advice uses the same wording. Code counts 52 weeks, then takes the next rent day, because a new rent can only start at the beginning of a rent period (section 13(2)). GOV.UK’s example gives the same date: 1 February 2027 after an increase on 1 February 2026.

| Test | Input | Expected |
| --- | --- | --- |
| Fixed rise | “Rent will increase by 3% on each anniversary” | Red |
| Index-linked | “Rent will rise in line with CPI each April” | Red |
| Landlord review | “The landlord may review the rent annually” | Amber |
| Notice, form not named | “The Landlord may increase the rent annually by giving notice to the Tenant” (clause 3.5 of the sample) | Amber; shown on R6’s card |
| Agreement alone | “The rent may be increased by agreement” | Red; Form 4A is needed even if the renter agrees |
| Legal route only | “Rent may be increased under section 13 of the Housing Act 1988” | Green |
| Agreed before May, starts after | Clause rise agreed March 2026, due June 2026 | Red; message says the rise does not apply |
| Last rise known | Last increase took effect 1 Feb 2026, rent due on the 1st | Red; message says not before 1 Feb 2027 (the first rent day after 52 weeks) |
| Vague wording | “Rent may be adjusted from time to time” | Amber |
| No such clause | The agreement says nothing about the rent going up | Doesn’t apply: “no clause found” |

## R2a Rent paid before the tenancy starts (MVP)

For agreements signed on or after 1 May 2026, the most a landlord can require between signing and the start date is the “initial rent”: the first month’s rent, or, for shorter rent periods, rent for periods ending within the first 28 days.

**Verified 20** **Dec 2026:** new section 4B(2)(c) and (12) allow only “initial rent” between signing and the start: the first rent period, or periods ending within 28 days of its first day. Section 4B(2)(a) excludes tenancies entered into before 1 May 2026. No rent can be required before signing: [Tenant Fees Act 2019, Schedule 1, paragraph 1(1A)](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1) makes rent payable before an assured tenancy is entered into a prohibited payment.

- **Applies to:** eligible tenancies signed on or after 1 May 2026. Not excepted tenancies: social housing let by a private registered provider, or a homelessness let under Part 7 of the Housing Act 1996. The ban on rent before signing covers those lets too, so it is checked first.
- **Facts:** signing date, start date, rent amount, rent frequency. Whether it is a homelessness let is read from the agreement; the renter isn’t asked.
- **Clause signal:** money due on signing or before move-in described as rent: “X months’ rent in advance”, “rent up front”.
- **Decision:**
  1. Signing date is unknown → **Amber**.
  2. Signed before 1 May 2026 → **Not affected**.
  3. Rent is required before the agreement is signed → **Red**.
  4. Excepted tenancy → **Not affected**.
  5. Rent frequency is “Other” or “Not sure”, the amount is unknown, or rent is paid every 3 months or every year (R12 replaces those periods with monthly ones, and the MVP doesn’t work out the new monthly rent) → **Amber**.
  6. Amount required before the start is no more than the initial rent → **Green**.
  7. Amount is more than the initial rent → **Red**.
- **Initial rent, worked out by code:** monthly → one month’s rent. Weekly, fortnightly or 4-weekly → the rent for every period that ends within 28 days of the start date.
- **Renter message (Red):** “This clause asks for more rent before your tenancy starts than the law allows. Your landlord can only require \[initial rent\]. The rest of this term has no effect.”
- **Renter message (Red, rent before signing):** “Your landlord can’t ask for, encourage or accept rent before you sign the tenancy agreement. This payment is banned.”
- **Source:** [section 8 of the Renters’ Rights Act 2025](https://www.legislation.gov.uk/ukpga/2025/26/section/8/enacted) (new section 4B of the Housing Act 1988, subsections (2) and (12)); [GOV.UK overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants), the plain-English line shown on the card; [latest version of section 4B](https://www.legislation.gov.uk/ukpga/1988/50/section/4B); [Tenant Fees Act 2019, Schedule 1, paragraph 1(1A)](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1); [GOV.UK statutory guidance on rent in advance](https://www.gov.uk/government/publications/asking-for-rent-in-advance-guidance-for-local-authorities/asking-for-rent-in-advance-guidance-for-local-authorities).

| Test | Input | Expected |
| --- | --- | --- |
| One month up front | Signed June 2026, £1,200 monthly, £1,200 due on signing | Green |
| Two months up front | Signed June 2026, £1,200 monthly, £2,400 due on signing | Red |
| Rent before signing | Signed June 2026, £1,200 monthly, £1,200 rent due before the agreement is signed | Red |
| Six months up front | Signed June 2026, £1,200 monthly, £7,200 due on signing | Red |
| Weekly, 4 weeks | Signed June 2026, £300 weekly, £1,200 before start | Green |
| Weekly, 6 weeks | Signed June 2026, £300 weekly, £1,800 before start | Red |
| Fortnightly, 2 periods | Signed June 2026, £600 fortnightly, £1,200 before start (second period ends on day 28) | Green |
| Signed before May | Signed March 2026, £1,200 monthly, £2,400 due on signing | Not affected |
| Frequency unknown | Signed June 2026, frequency “not sure” | Amber |
| Paid every 3 months | Signed June 2026, £3,600 every 3 months, £3,600 due on signing | Amber; R12 gives Red for the rent period |
| Signing date unknown | Signed, date “not sure”, £1,200 monthly, £2,400 due on signing | Amber; message names the signing date |
| Not signed yet | Not signed, £1,200 monthly, £2,400 due on signing | Red; today’s date is used as the signing date |
| Nothing before the start | “The first month’s rent is due on the day the tenancy starts” | Doesn’t apply: “no rent due before you move in” |

## R2b Rent due in advance during the tenancy (later)

For agreements signed on or after 1 May 2026, a term that makes rent due before the period it pays for has no effect; that rent falls due on the regular rent day in that period (or on the period’s first day if there is no regular pattern) instead. A tenant can still choose to pay early.

- **Applies to:** eligible tenancies signed on or after 1 May 2026, except social housing let by a private registered provider and homelessness lets under Part 7 of the Housing Act 1996.
- **Facts:** signing date, rent frequency, rent day.
- **Clause signal:** several periods paid at once (“6 months’ rent every 6 months”), or rent due a set time before its period starts.
- **Decision:**
  1. Signed before 1 May 2026 → **Not affected**.
  2. Excepted tenancy → **Not affected**.
  3. Rent for a period is due before that period starts → **Red**.
  4. Rent is due on the first day (or another day) of the period it covers → **Green**.
  5. Timing can’t be read from the clause → **Amber**.
- **Watch out:** “payable monthly in advance on the 1st” is normal wording for paying each month’s rent at the start of that month. It is Green, not Red. Money due before the tenancy starts is R2a, not this rule.
- **Renter message (Red):** “This term has no effect. Rent for each period is due on your regular rent day in that period (or its first day if there isn’t one), not before. You can still choose to pay early if you want to.”
- **Source:** [section 8 of the Renters’ Rights Act 2025](https://www.legislation.gov.uk/ukpga/2025/26/section/8/enacted) (new section 4B, subsections (1) to (5) and (12)); [latest version of section 4B](https://www.legislation.gov.uk/ukpga/1988/50/section/4B); [GOV.UK statutory guidance on rent in advance](https://www.gov.uk/government/publications/asking-for-rent-in-advance-guidance-for-local-authorities/asking-for-rent-in-advance-guidance-for-local-authorities).

| Test | Input | Expected |
| --- | --- | --- |
| Normal monthly | Signed June 2026: “Rent is payable monthly in advance on the 1st of each month” | Green |
| Six months at a time | Signed June 2026: “The tenant will pay 6 months’ rent every 6 months” | Red |
| Due early | Signed June 2026: “Each month’s rent is due 7 days before the month begins” | Red |
| Signed before May | Signed March 2026: “6 months’ rent every 6 months” | Not affected |
| No timing given | Signed June 2026: “Rent shall be paid in advance” | Amber |

## R4 Fixed terms and end dates (later)

An assured tenancy can no longer have an end date: new tenancies are periodic, and most existing fixed terms became periodic on 1 May 2026.

- **Applies to:** every eligible tenancy. Council, housing association, student halls and lodger lets have different rules and are already stopped by the eligibility check.
- **Facts:** signing date (only changes the message: existing or new tenancy).
- **Clause signal:** “fixed term of”, “the term ends on”, an end date, a minimum term, or a break clause.
- **Decision:**
  1. The clause sets an end date, fixed term, minimum term or break clause → **Amber**.
  2. The clause describes a rolling (periodic) tenancy → **Green**.
- **Why Amber, not Red:** the term no longer applies rather than making the agreement unlawful, and the renter’s next step is to understand their notice rights.
- **Renter message (Amber):** “This end date no longer applies. Your tenancy rolls on, for example month to month. You can end it with 2 months’ written notice, or less if you and your landlord agree in writing.” For tenancies signed before 1 May 2026, add “Your tenancy became a rolling tenancy on 1 May 2026.”
- **Source:** [GOV.UK Renters’ Rights Act overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants), sections on tenancy agreements with an end date and ending your tenancy.
- **Open check:** new section 4A(1)(a) makes a fixed term of no effect, and new section 5(1ZA) of the Protection from Eviction Act 1977 lets a tenant leave on 2 months’ notice. A clause making the tenant pay rent to a fixed end date relies on a term that no longer works, but no page I read says so outright. Keep it Amber in the MVP and ask a housing adviser whether it should be Red.

| Test | Input | Expected |
| --- | --- | --- |
| New fixed term | Signed June 2026: “A fixed term of 12 months from 1 July 2026” | Amber |
| Existing fixed term | Signed 2025: “The term ends on 31 December 2026” | Amber; message says it became rolling on 1 May 2026 |
| Break clause | “Either party may end the tenancy after 6 months” | Amber |
| Minimum term | “The tenant agrees to stay for at least 12 months” | Amber |
| Periodic | “This is a monthly periodic tenancy” | Green |

## R6 How and when rent can go up (MVP)

Rent can rise only once a year, not in the first year, using Form 4A with at least 2 months’ notice, and the tenant can ask the First-tier Tribunal to set the rent. R1 covers how the rent goes up (an amount, a formula or another method); R6 covers timing and notice.

**Verified 20** **Dec 2026:** section 13 as amended covers every assured tenancy except social housing let by a private registered provider (or any tenancy named in regulations under section 13(4C)(b)), and counts 52 weeks before an increase can take effect again. The 2-month minimum and Form 4A are stated in GOV.UK’s landlord guidance; section 13(2)(a) itself now reads “two months after the date of the service of the notice”, and [Form 4A](https://assets.publishing.service.gov.uk/media/69eb2022606c20d412163366/Form_4A.pdf) cites section 13(2).

- **Applies to:** every eligible tenancy.
- **Facts:** start date; date the last increase took effect (optional, for the message).
- **Clause signal:** how often rent can change, how much notice the landlord gives, and how the tenant is told.
- **Decision (any one makes it Red):**
  1. Allows increases more than once a year → **Red**.
  2. Allows an increase to take effect in the first year → **Red**.
  3. Gives less than 2 months’ notice → **Red**.
  4. Uses a method other than Form 4A, such as a letter, an email or agreement alone → **Red**.
  5. Once a year, not in the first year, Form 4A or section 13, at least 2 months → **Green**.
  6. Timing or notice not stated clearly → **Amber**.
- **Renter message (Red):** “This clause doesn’t match the legal process. Rent can only go up once a year, not in your first year, using Form 4A with at least 2 months’ notice. If you think the new rent is above the market rate, you can ask the First-tier Tribunal to decide; the tribunal must get your application before the new rent starts.”
- **Key date, worked out by code:** the earliest rent rise is the first day of a rent period at least 52 weeks after the tenancy’s first day, or after the last increase if there was one. Code counts the rent periods from that same date, because the renter isn’t asked for the rent day. Form 4A must reach the renter at least 2 months before the rise. Example: a monthly tenancy from 1 July 2026 gives 1 July 2027, with Form 4A by 1 May 2027. The rare 53-week case in section 13(3B) isn’t worked out.
- **Source:** [GOV.UK rent increases guidance](https://www.gov.uk/assured-tenancy-agreements-a-guide-for-landlords/rent-increases), sections on using Form 4A and tenant challenges; [GOV.UK overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants), the plain-English line shown on the card; [Housing Act 1988, section 13(2) and (4)](https://www.legislation.gov.uk/ukpga/1988/50/section/13); [Form 4A (05.26)](https://assets.publishing.service.gov.uk/media/69eb2022606c20d412163366/Form_4A.pdf).
- **Note:** notice by email is fine if the agreement allows it; the problem is skipping Form 4A, not the delivery method.

| Test | Input | Expected |
| --- | --- | --- |
| Twice a year | “Rent may be reviewed every 6 months” | Red |
| First year | Start 1 July 2026: “Rent will increase after 6 months” | Red |
| Short notice | “The landlord will give 1 month’s notice of any increase” | Red |
| No Form 4A | “The landlord may increase rent by writing to the tenant” | Red |
| Matches the law | “Rent may be increased once a year using Form 4A, with at least 2 months’ notice” | Green |
| Email delivery | “Form 4A may be served by email”, with all other conditions met | Green |
| Notice, form not named | “The Landlord may increase the rent annually by giving notice to the Tenant” (clause 3.5 of the sample) | Amber |
| Agreement alone | “The rent may be increased by agreement” | Red; GOV.UK says the Form 4A process applies even if the renter has agreed |

## R9 Deposits (MVP)

A deposit can be at most 5 weeks’ rent (annual rent under £50,000) or 6 weeks’ rent (£50,000 or more), and it must go into an approved scheme within 30 days.

**Verified 17 Dec 2026:** Tenant Fees Act 2019, Schedule 1, paragraph 2 sets the 5- and 6-week caps (one week = annual rent ÷ 52). Housing Act 2004 section 213(3) and (6) require scheme protection and the prescribed information within 30 days, and from 1 May 2026 the section covers every private assured tenancy. [Section 213](https://www.legislation.gov.uk/ukpga/2004/34/section/213/data.html)

- **Applies to:** every eligible tenancy.
- **Facts:** rent amount and frequency; deposit amount (from the clause or confirmed by the renter).
- **Clause signal:** “deposit”, “security deposit”, “damage deposit”, a scheme name, or who holds the money.
- **Code works out:** annual rent = rent × periods per year (monthly 12, 4-weekly 13, fortnightly 26, weekly 52, every 3 months 4, every year 1). The Act doesn’t define annual rent, so these periods are our method. One week’s rent = annual rent ÷ 52. Cap = 5 weeks if annual rent is under £50,000, otherwise 6 weeks. Use exact decimal maths, not floats, and round the cap down to the penny.
- **Decision:**
  1. The rent, how often it is paid, or the deposit amount is unknown → **Amber**.
  2. Deposit is more than the cap → **Red**.
  3. The clause says the deposit won’t be protected, or gives a deadline later than 30 days → **Red**.
  4. Within the cap and the clause names an approved scheme or protection within 30 days → **Green**.
  5. Within the cap but the clause says nothing about protection → **Amber** (“check you get scheme details within 30 days”).
- **Approved schemes in England:** Deposit Protection Service, MyDeposits, Tenancy Deposit Scheme.
- **Renter message (Red, over the cap):** “Your deposit is more than the legal limit of \[cap\], which is \[5 or 6\] weeks’ rent. The extra \[amount\] is a banned payment.”
- **Renter message (Red, not protected):** “Your landlord must protect your deposit in an approved scheme within 30 days of getting it, and give you the scheme’s details by then. This clause doesn’t match the law.”
- **Key date, worked out by code:** the last day to protect the deposit is 29 days after the day the landlord gets it, because the 30 days in section 213(3) include that day.
- **Source:** [Tenant Fees Act 2019, Schedule 1, paragraph 2](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1); [GOV.UK deposit protection](https://www.gov.uk/tenancy-deposit-protection).
- **Settled:** the scheme information (property address, deposit amount, the scheme and its dispute service, the landlord’s contact details and more) is given separately within 30 days, so it can’t be checked from the agreement. The Green and Amber messages remind the renter to expect it; there is no extra check.

| Test | Input | Expected |
| --- | --- | --- |
| Within cap, monthly | £1,200 monthly (cap £1,384.61); deposit £1,384 in the DPS | Green |
| Over cap, monthly | £1,200 monthly; deposit £1,500 | Red; extra £115.39 |
| High rent | £5,000 monthly (annual £60,000, cap £6,923.07); deposit £6,900 in MyDeposits | Green |
| Weekly, at the cap | £300 weekly (cap £1,500); deposit £1,500 in TDS | Green |
| Weekly, a pound over | £300 weekly; deposit £1,501 | Red |
| Not protected | “The landlord will hold the deposit” with no scheme | Amber; an insured scheme lets the landlord hold the money |
| Silent on protection | Within the cap, no scheme mentioned | Amber |
| Unknown amount | Deposit amount not in the agreement | Amber |

## R10 Fees and charges (later)

A landlord or agent can only charge the payments on the Tenant Fees Act’s permitted list; anything else, such as an admin or check-out fee, is banned.

- **Applies to:** every eligible tenancy.
- **Facts:** rent amount and frequency (for the holding deposit cap). The AI extracts each charge in a clause as its own item: what it’s for, the amount, and when it applies.
- **Clause signal:** “fee”, “charge”, “cost”, “payable by the tenant”, or a named amount that isn’t rent or the deposit.
- **Decision, for each charge:**
  1. Not on the permitted list (admin, referencing, inventory, check-in or check-out, renewal, set-up) → **Red**.
  2. Holding deposit: up to 1 week’s rent → **Green**; more → **Red**.
  3. Late rent: only interest, only once rent is 14 days late, at no more than 3% above the Bank of England base rate → **Green**; a flat fee, a charge before rent is 14 days late (once it is, interest can count from the due date) or a higher rate → **Red**.
  4. Lost key or security device: reasonable costs with written evidence → **Green**; a fixed amount → **Amber**.
  5. Changes the tenant asks for (variation, assignment, novation): up to £50, or reasonable costs if higher → **Green**; a fixed amount above £50 → **Amber**.
  6. Leaving at the tenant’s request: only when the tenant leaves without the notice required, capped at the landlord’s loss → **Green**; a fixed early-exit fee → **Red**.
  7. Damages for breaking the agreement; council tax; utilities; TV licence; phone, broadband and TV services → **Green**.
  8. Purpose or amount unclear → **Amber**.
- **Code works out:** one week’s rent = annual rent ÷ 52, as in R9.
- **Renter message (Red):** “This is a banned fee under the Tenant Fees Act 2019. Your landlord or agent can’t charge it.” For a capped payment (holding deposit, late-rent interest, a change or early-exit charge), say instead: “The part above the legal limit, \[amount\], is a banned payment.”
- **Source:** [Tenant Fees Act 2019, Schedule 1, paragraphs 1 to 11](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1); [GOV.UK Tenant Fees Act collection](https://www.gov.uk/government/collections/tenant-fees-act); [GOV.UK: Fees you can charge as part of a tenancy](https://www.gov.uk/guidance/fees-you-can-charge-as-part-of-a-tenancy); [Tenant Fees Act 2019: statutory guidance for enforcement authorities](https://www.gov.uk/government/publications/tenant-fees-act-amended-by-the-renters-rights-act-2025/tenant-fees-act-2019-statutory-guidance-for-enforcement-authorities); Tenant Fees Act 2019, [section 1](https://www.legislation.gov.uk/ukpga/2019/4/section/1) and [section 4](https://www.legislation.gov.uk/ukpga/2019/4/section/4).
- **Open checks:** a fixed interest rate (such as 8%) can only be judged against the current Bank of England base rate, which isn’t published on legislation.gov.uk or GOV.UK (Non-official only); decide where the app gets it. Answered 20 Dec 2026: a term requiring a banned payment is not binding on the tenant, and the rest of the agreement still applies ([section 4(1) and (3)](https://www.legislation.gov.uk/ukpga/2019/4/section/4), with [section 1(6)(d)](https://www.legislation.gov.uk/ukpga/2019/4/section/1)). A clause requiring a professional clean or a cleaning fee is Red: a landlord can’t require the tenant to take out a contract for a service with a third party (section 1(3)(a)), and [GOV.UK](https://www.gov.uk/guidance/fees-you-can-charge-as-part-of-a-tenancy) says landlords can’t routinely require a cleaning fee. A clause asking for the home back in the condition it was let, allowing for fair wear and tear, is Green; actual cleaning costs can come from the deposit with evidence.

| Test | Input | Expected |
| --- | --- | --- |
| Admin fee | “A £200 administration fee is payable on signing” | Red |
| Check-out fee | “Check-out fee of £120” | Red |
| Holding deposit over | £1,200 monthly (1 week ≈ £276.92); holding deposit £300 | Red |
| Holding deposit within | £1,200 monthly; holding deposit £250 | Green |
| Flat late fee | “£30 for each late payment” | Red |
| Legal late interest | “Interest at 3% above Bank of England base rate on rent unpaid 14 days after the due date” | Green |
| Too much interest | “Interest at 8% on late rent from the due date” | Red |
| Change of tenant | “£50 to change a tenant at the tenant’s request” | Green |
| Bills | “The tenant pays utilities and council tax” | Green |
| Early exit fee | “A £500 fee if the tenant leaves early” | Red |
| Fixed key charge | “Lost keys: £75 per key” | Amber |

## R12 Rent periods longer than a month (MVP)

Rent periods must be monthly or 28 days or shorter. A longer period, such as quarterly, has no effect, and the tenancy instead runs in one-month periods from its first day, with rent due on the first day of each period.

**Verified 20** **Dec 2026:** new section 4A(3) and (8), as enacted, make rent-period terms of no effect unless each period is 28 days or shorter or monthly. Section 146 of the Act continues existing tenancies as “section 4A assured tenancies”, so the rule covers tenancies signed before 1 May 2026 too. For those tenancies, [Schedule 6 paragraph 2](https://www.legislation.gov.uk/ukpga/2025/26/schedule/6) limits the change to rent periods starting on or after 1 May 2026, and the monthly periods start on that date or on the day after the rent period then running ends. [Section 146](https://www.legislation.gov.uk/ukpga/2025/26/section/146)

- **Applies to:** every eligible tenancy, including those signed before 1 May 2026.
- **Facts:** rent frequency. The length of the first period, if it differs, is read from the clause; the renter isn’t asked for it.
- **Clause signal:** “per quarter”, “termly”, “every 6 months”, “per annum payable annually”.
- **Decision:**
  1. Rent periods of 28 days or less, or monthly → **Green**. For monthly rent, a different first period of up to 30 days doesn’t change this; with weekly or other short periods, the first period must also be 28 days or shorter.
  2. Any other rent period (over 28 days and not monthly, such as every 30 days or quarterly) → **Red**.
  3. Frequency can’t be read from the clause → **Amber**.
- **Renter message (Red):** “Rent periods must be monthly or 28 days or shorter, so this one has no effect. Your tenancy runs month to month from its first day, with rent due on the first day of each monthly period. The monthly amount is set by a formula in the Act.” For tenancies signed before 1 May 2026, replace “from its first day” with “from 1 May 2026, or from the day after the rent period running on that date ended”.
- **Not in the MVP:** working out the new monthly amount. Subsection (6) sets it as R ÷ D × 30.42, where R is the rent that would have been due for the first rent period under the void terms and D is the number of whole days in that period; for tenancies signed before 1 May 2026, R is the rent for the period before the first new monthly period (Schedule 6 paragraph 2(c)). Read the formula on the page again before using it; it is shown there as an image.
- **Overlap:** quarterly rent paid at the start of each quarter can also fail R2b for tenancies signed on or after 1 May 2026. Show both findings on the same clause.
- **Source:** [Renters’ Rights Act 2025, section 1](https://www.legislation.gov.uk/ukpga/2025/26) (new section 4A of the Housing Act 1988, subsections (3) to (6) and (8)); [latest version of section 4A](https://www.legislation.gov.uk/ukpga/1988/50/section/4A); [Renters’ Rights Act 2025, Schedule 6, paragraph 2](https://www.legislation.gov.uk/ukpga/2025/26/schedule/6).

| Test | Input | Expected |
| --- | --- | --- |
| Quarterly | “Rent of £3,600 per quarter” | Red |
| Six-monthly | “Rent payable every 6 months” | Red |
| Existing tenancy | Signed 2025: “Rent payable quarterly” | Red |
| Monthly | “£1,200 per calendar month” | Green |
| Weekly | “£300 per week” | Green |
| Every 4 weeks | “Rent due every 4 weeks” | Green |
| Every 30 days | “Rent due every 30 days” | Red |
| Short first period | First period of 20 days, then monthly | Green |
| Unclear | “Rent as agreed between the parties” | Amber |

## Sources

Pages opened for these specs on 17 December 2026:

- [Renters’ Rights Act 2025 (new sections 4A and 5(1ZA))](https://www.legislation.gov.uk/ukpga/2025/26)
- [Renters’ Rights Act 2025, section 8 (new section 4B, Housing Act 1988)](https://www.legislation.gov.uk/ukpga/2025/26/section/8/enacted)
- [Housing Act 1988, section 13](https://www.legislation.gov.uk/ukpga/1988/50/section/13)
- [Renters’ Rights Act 2025 (Commencement No. 2 and Transitional and Saving Provisions) Regulations 2026](https://legislation.gov.uk/uksi/2026/421)
- [Tenant Fees Act 2019, Schedule 1](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1)
- [GOV.UK: rent increases (guidance for landlords)](https://www.gov.uk/assured-tenancy-agreements-a-guide-for-landlords/rent-increases)
- [GOV.UK: asking for rent in advance (statutory guidance)](https://www.gov.uk/government/publications/asking-for-rent-in-advance-guidance-for-local-authorities/asking-for-rent-in-advance-guidance-for-local-authorities)
- [GOV.UK: Renters’ Rights Act overview for tenants](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants)
- [GOV.UK: tenancy deposit protection](https://www.gov.uk/tenancy-deposit-protection) and [information landlords must give tenants](https://www.gov.uk/tenancy-deposit-protection/information-landlords-must-give-tenants)
- [GOV.UK: Tenant Fees Act collection](https://www.gov.uk/government/collections/tenant-fees-act)
- [Citizens Advice: rent increases](https://www.citizensadvice.org.uk/housing/renting-privately/during-your-tenancy/dealing-with-a-rent-increase/) (not an official source; official: [Housing Act 1988, section 13(2)(c) and (3A)](https://www.legislation.gov.uk/ukpga/1988/50/section/13) and [SI 2026/421, regulation 7](https://www.legislation.gov.uk/uksi/2026/421/regulation/7/made))

Added on 20 December 2026:

- [Housing Act 1988, section 4A (latest version)](https://www.legislation.gov.uk/ukpga/1988/50/section/4A)
- [Housing Act 1988, section 4B (latest version)](https://www.legislation.gov.uk/ukpga/1988/50/section/4B)
- [Renters’ Rights Act 2025, section 145](https://www.legislation.gov.uk/ukpga/2025/26/section/145) and [section 146](https://www.legislation.gov.uk/ukpga/2025/26/section/146)
- [Renters’ Rights Act 2025, Schedule 6](https://www.legislation.gov.uk/ukpga/2025/26/schedule/6)
- [SI 2026/421, regulation 2](https://www.legislation.gov.uk/uksi/2026/421/regulation/2/made) and [regulation 7](https://www.legislation.gov.uk/uksi/2026/421/regulation/7/made)
- [Protection from Eviction Act 1977, section 5](https://www.legislation.gov.uk/ukpga/1977/43/section/5)
- [Housing Act 2004, section 213](https://www.legislation.gov.uk/ukpga/2004/34/section/213)
- [Tenant Fees Act 2019, section 1](https://www.legislation.gov.uk/ukpga/2019/4/section/1), [section 4](https://www.legislation.gov.uk/ukpga/2019/4/section/4) and [section 28](https://www.legislation.gov.uk/ukpga/2019/4/section/28)
- [GOV.UK: Form 4A (05.26)](https://assets.publishing.service.gov.uk/media/69eb2022606c20d412163366/Form_4A.pdf)
- [GOV.UK: Fees you can charge as part of a tenancy](https://www.gov.uk/guidance/fees-you-can-charge-as-part-of-a-tenancy)
- [GOV.UK: Tenant Fees Act 2019 statutory guidance for enforcement authorities](https://www.gov.uk/government/publications/tenant-fees-act-amended-by-the-renters-rights-act-2025/tenant-fees-act-2019-statutory-guidance-for-enforcement-authorities)

Checked again on 23 December 2026, along with sections 4A, 4B and 13 of the Housing Act 1988 and GOV.UK’s pages on rent increases, rent in advance and the overview for tenants:

- [Renters’ Rights Act 2025, section 6](https://www.legislation.gov.uk/ukpga/2025/26/section/6/enacted) and the Act’s [explanatory notes](https://www.legislation.gov.uk/ukpga/2025/26/notes/division/7/index.htm)
- [SI 2026/421, regulations 2 and 7](https://www.legislation.gov.uk/uksi/2026/421/made)
- [Housing Act 2004, Part 6, Chapter 4 (section 213)](https://www.legislation.gov.uk/ukpga/2004/34/part/6/chapter/4)
- [Tenant Fees Act 2019, Schedule 1, paragraph 2](https://www.legislation.gov.uk/ukpga/2019/4/schedule/1/paragraph/2)

No open check blocks the MVP. Before the later rules ship: decide whether a pay-to-the-end clause is Red (R4), and decide where the app gets the Bank of England base rate (R10). The monthly rent formula (R12) is now recorded and only needed if the app ever shows a converted rent.
