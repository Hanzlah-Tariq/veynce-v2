import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import { statusQuery } from "../../api/status";
import { buttonClass } from "../../ui/button";
import { PrivacyNote } from "../../ui/privacy-note";
import { Tag } from "../../ui/status-tag";
import { useTitle } from "../../ui/use-title";
import { ExampleFinding } from "./example-finding";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function HomePage() {
  useTitle("Check your tenancy agreement");
  const { data } = useQuery(statusQuery);
  return (
    <div className="flex flex-col gap-20">
      <Hero />
      <HowItWorks />
      <section className="flex flex-wrap items-start gap-12">
        <WhatWeCheck
          rulesCheckedOn={
            data && dateFormat.format(new Date(data.last_checked))
          }
        />
        <YourData />
      </section>
    </div>
  );
}

function Hero() {
  return (
    <section className="flex flex-wrap items-center gap-12">
      <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-6">
        <div className="flex flex-wrap gap-2">
          <Tag className="bg-status-none-bg pl-3 text-status-none">
            England only
          </Tag>
          <Tag className="bg-brand-tint pl-3 text-brand">
            Updated for the Renters' Rights Act
          </Tag>
        </div>
        <h1 className="display">
          Check your tenancy agreement against 5 renting rules
        </h1>
        <p className="lead">
          Before or after you sign, see which clauses may break the rules. Each
          finding shows the clause in your own PDF and the official wording
          behind it.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Link
            to="/start/$step"
            params={{ step: "1" }}
            className={clsx(buttonClass("primary"), "max-sm:w-full")}
          >
            Start your check
            <ArrowRight aria-hidden="true" size={18} strokeWidth={2.25} />
          </Link>
          <Link
            to="/example"
            className={clsx(buttonClass("tertiary"), "max-sm:w-full")}
          >
            See an example report
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Free · No account · About 2 minutes</p>
          <PrivacyNote variant="short" />
        </div>
      </div>
      <div className="min-w-0 flex-[1_1_480px]">
        <ExampleFinding />
      </div>
    </section>
  );
}

const steps = [
  [
    "Answer 4 questions",
    "Where the home is, who your landlord is, and whether you have signed.",
  ],
  [
    "Choose your agreement",
    "A PDF with text you can select, not a scan or a photo.",
  ],
  [
    "Confirm the facts",
    "We show the dates and amounts we found. You correct anything wrong.",
  ],
  [
    "Get your report",
    "What may break the rules, why, and what to ask your landlord.",
  ],
];

function HowItWorks() {
  return (
    <section aria-labelledby="how" className="flex flex-col gap-6">
      <h2 className="h2" id="how">
        How it works
      </h2>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
        {steps.map(([title, text], index) => (
          <li
            key={title}
            className="flex flex-col gap-2 border-brand border-t-2 pt-4"
          >
            <h3 className="h3">
              <span className="mr-2 text-brand tabular-nums">{index + 1}</span>
              {title}
            </h3>
            <p className="text-text-secondary">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const rules = [
  [
    "Deposit limit",
    "At most 5 weeks' rent, or 6 if rent is £50,000 a year or more.",
  ],
  [
    "Rent before you move in",
    "No more than the first month's rent between signing and the start date.",
  ],
  [
    "How rent can go up",
    "Once a year, with 2 months' notice on Form 4A (the official form for a rent increase).",
  ],
  [
    "Rent review clauses",
    "Fixed rises or rises linked to inflation no longer apply.",
  ],
  ["Rent period", "Rent can be due for a month at most, not a longer period."],
];

function WhatWeCheck({ rulesCheckedOn }: { rulesCheckedOn?: string }) {
  return (
    <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
      <h2 className="h2">What we check</h2>
      <p className="text-text-secondary">
        Code checks each rule against the official source. The AI never decides
        a result.
        {rulesCheckedOn && ` Rules last checked on ${rulesCheckedOn}.`}
      </p>
      <dl className="mt-2 border-border border-t">
        {rules.map(([name, limit]) => (
          <div
            key={name}
            className="flex flex-wrap gap-x-6 gap-y-1 border-border border-b py-4"
          >
            <dt className="flex-[1_1_200px] font-semibold">{name}</dt>
            <dd className="min-w-0 flex-[999_1_340px] text-text-secondary">
              {limit}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-text-secondary">
        Anything else is shown as Not checked, never as fine.
      </p>
    </div>
  );
}

function YourData() {
  return (
    <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-xl border border-secure-line bg-secure-bg p-6">
      <h2 className="h3">Your data</h2>
      <ul className="flex list-disc flex-col gap-3 pl-5">
        <li>
          Your browser reads the PDF. The file is never uploaded, but its text
          and your answers go to our servers to be checked.
        </li>
        <li>
          Names, addresses and bank details are removed before any AI sees the
          text.
        </li>
        <li>
          Nothing is stored on our servers. Your answers are kept only in this
          browser tab and deleted when you close it.
        </li>
      </ul>
    </div>
  );
}
