import clsx from "clsx";
import { CalendarDays } from "lucide-react";
import type { ReactNode } from "react";
import { buttonClass } from "../../ui/button";
import { CopyButton } from "../../ui/copy-button";
import { longDate } from "../../ui/format";
import { HelpLinks } from "../../ui/help-links";
import { TextLink } from "../../ui/text-link";
import { type ReportData, useReport } from "../report/use-report";
import { calendarLink } from "./ics";

export const helpLinks = [
  {
    name: "Shelter",
    description: "Free housing advice online and by phone.",
    href: "https://www.shelter.org.uk/",
  },
  {
    name: "Citizens Advice",
    description: "Help with deposits, fees and your rights.",
    href: "https://www.citizensadvice.org.uk/",
  },
  {
    name: "Your council",
    description: "Its private housing team can step in.",
    href: "https://www.gov.uk/find-local-council",
  },
];

/** The heading and first line, on the screen and on paper. */
export function nextStepsIntro({ signed, summary }: ReportData) {
  const { questions, counts } = summary;
  const these = questions.length === 1 ? "this question" : "these questions";
  const title = signed ? "What you can do now" : "Before you sign";
  if (questions.length)
    return {
      title,
      line: signed
        ? `You can ask your landlord ${these}.`
        : `Ask your landlord ${these} before you sign.`,
    };
  const why =
    summary.verdict.key === "none"
      ? "None of the 5 rules applied"
      : counts.amber
        ? "We are re-checking a rule"
        : "The rules we checked look fine";
  const yet = counts.amber ? " yet" : "";
  const read = counts.not_checked
    ? ` Read the clauses we didn’t check${signed ? "" : " before you sign"}.`
    : "";
  return {
    title,
    line: `${why}, so there are no questions to ask${yet}.${read}`,
  };
}

export function NextStepsPanel() {
  const report = useReport();
  const { questions, key_dates } = report.summary;
  const { title, line } = nextStepsIntro(report);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="h2">{title}</h2>
        <p className="text-text-secondary">{line}</p>
      </div>
      {questions.length > 0 && <LandlordQuestions questions={questions} />}
      {key_dates.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="h3">Key dates</h3>
          <dl className="border-border border-t">
            {keyDates(report).map((date) => (
              <DateRow key={date.what} {...date} />
            ))}
          </dl>
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h3 className="h3">Where to get help</h3>
        <HelpLinks items={helpLinks} layout="grid" />
      </section>
    </div>
  );
}

function LandlordQuestions({ questions }: { questions: string[] }) {
  const several = questions.length > 1;
  const shared = `${questions
    .map((question, index) => `${index + 1}. ${question}`)
    .join("\n")}\n\nFrom my Veynce report. Information, not legal advice.`;
  const body = encodeURIComponent(shared);
  const subject = encodeURIComponent("Questions about my tenancy agreement");
  const link = clsx(buttonClass("secondary", "md"), "max-sm:w-full");
  return (
    <section className="flex flex-col gap-4">
      <h3 className="h3">
        {several ? "Questions" : "Question"} for your landlord
      </h3>
      <ol className="flex flex-col gap-3">
        {questions.map((question, index) => (
          <li
            key={question}
            className="flex flex-col items-start gap-3 rounded-xl border border-border bg-surface px-5 py-4"
          >
            <p>
              <span className="font-semibold">{index + 1}.</span> {question}
            </p>
            {several && (
              <CopyButton
                variant="tertiary"
                className="pl-0!"
                text={question}
                label="Copy"
                srLabel={`question ${index + 1}`}
              />
            )}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton
          variant="primary"
          className="max-sm:w-full"
          text={shared}
          label={several ? "Copy all questions" : "Copy question"}
        />
        <a className={link} href={`mailto:?subject=${subject}&body=${body}`}>
          Send by email
        </a>
        <a
          className={link}
          href={`https://wa.me/?text=${body}`}
          target="_blank"
          rel="noopener"
        >
          Send on WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </section>
  );
}

type DateText = { when: string; what: string; more: string; on: string | null };

/** The words for each date, on the screen and on paper. */
export function keyDates({ summary }: ReportData): DateText[] {
  return summary.key_dates.map(({ kind, on, form_4a_by }) => {
    if (kind === "deposit_protection")
      return {
        on,
        when: on ? longDate(on) : "Within 30 days of paying it",
        what: "Deadline for your landlord to protect your deposit",
        more: `${on ? "The 30 days include the day you pay it. " : ""}You should get the scheme details by then too.`,
      };
    return {
      on,
      when: on ? longDate(on) : "",
      what: "Earliest date your rent can go up",
      more: `Your landlord must give you Form 4A at least 2 months before${form_4a_by ? `, by ${longDate(form_4a_by)}` : ""}.`,
    };
  });
}

function DateRow({ on, when, what, more }: DateText): ReactNode {
  return (
    <div className="grid grid-cols-[150px_1fr] gap-4 border-border border-b py-4 max-sm:grid-cols-1 max-sm:gap-1">
      <dt className="font-semibold tabular-nums">{when}</dt>
      <dd className="flex flex-col items-start gap-1">
        <span>{what}</span>
        <span className="small text-text-secondary">{more}</span>
        {on && (
          <TextLink
            href={calendarLink(on, what, more)}
            download={`${on}.ics`}
            className="small hit-44 inline-flex items-center gap-2"
          >
            <CalendarDays aria-hidden="true" size={16} />
            <span>
              Add to calendar
              <span className="sr-only">
                {" "}
                {what.charAt(0).toLowerCase() + what.slice(1)}
              </span>
            </span>
          </TextLink>
        )}
      </dd>
    </div>
  );
}
