import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import { type ReactNode, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { statusQuery } from "../../api/status";
import { ClauseQuote } from "../../ui/clause-quote";
import { count, longDate } from "../../ui/format";
import {
  helpLinks,
  keyDates,
  nextStepsIntro,
} from "../next-steps/next-steps-panel";
import { Numbers } from "./finding-detail";
import { FindingTags } from "./findings-list";
import { placeOf } from "./not-checked";
import { RulesList } from "./rules-list";
import { type Finding, useReport } from "./use-report";
import { scopeLine, VerdictSentence, verdictLook } from "./verdict-card";

/** The whole report on paper. Hidden on the screen. */
export function PrintReport() {
  const report = useReport();
  const { example, fileName, signed, findings, summary } = report;
  const { counts, not_checked, questions, key_dates, verdict } = summary;
  const { data: status } = useQuery(statusQuery);
  const { title, line } = nextStepsIntro(report);
  return (
    <div className="hidden flex-col gap-6 [print-color-adjust:exact] print:flex">
      <div className="flex flex-col gap-1">
        <h1 className="h1">{example ? "Example report" : "Your report"}</h1>
        <p className="text-text-secondary">
          {fileName} · {signed ? "signed" : "not signed yet"} ·{" "}
          {count(counts.clauses, "clause")}
        </p>
        <p className="small text-text-secondary">
          {status && `Rules checked on ${longDate(status.last_checked)} · `}
          {scopeLine}
        </p>
      </div>
      <section
        className={clsx(
          "rounded-xl border px-8 py-6",
          verdictLook(verdict.key).box,
        )}
      >
        <VerdictSentence />
      </section>
      {findings.length > 0 && (
        <section>
          <h2 className="h2 mb-2">Findings</h2>
          <p className="small mb-2 text-text-secondary">
            {counts.red + counts.amber} to check · {counts.green} passed
          </p>
          {findings.map((finding) => (
            <PrintedFinding key={finding.id} finding={finding} />
          ))}
        </section>
      )}
      <RulesList />
      {not_checked.length > 0 && (
        <section className="flex flex-col gap-2 rounded-xl border border-border px-5 py-4">
          <h2 className="h3">We didn’t check these clauses</h2>
          <p className="small text-text-secondary">
            Not checked does not mean they are fine.
          </p>
          <ul className="small">
            {not_checked.map((clause) => (
              <li
                key={clause.clause}
                className="break-inside-avoid border-border border-t py-2"
              >
                {placeOf(clause)}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex break-inside-avoid flex-col gap-4">
        <h2 className="h2">{title}</h2>
        <p className="text-text-secondary">{line}</p>
        {questions.length > 0 && (
          <ol>
            {questions.map((question, index) => (
              <li key={question} className="py-2">
                {index + 1}. {question}
              </li>
            ))}
          </ol>
        )}
        {key_dates.length > 0 && (
          <>
            <h3 className="h3">Key dates</h3>
            <div className="flex flex-col gap-2">
              {keyDates(report).map(({ when, what, more }) => (
                <p key={what}>
                  <span className="font-semibold">{when}</span> · {what}. {more}
                </p>
              ))}
            </div>
          </>
        )}
        <h3 className="h3">Where to get help</h3>
        <p className="small">
          {helpLinks.map(({ name, href }) => `${name} (${href})`).join(" · ")}
        </p>
      </section>
      <footer className="flex flex-col gap-1 border-border border-t pt-4">
        <p className="small">
          Information, not legal advice. Not a government service.
        </p>
        <PrintedOn />
      </footer>
    </div>
  );
}

function PrintedFinding({ finding }: { finding: Finding }) {
  const { source } = finding;
  return (
    <article className="flex flex-col gap-4 border-border border-t py-6">
      <div className="flex break-inside-avoid flex-col gap-4">
        <FindingTags finding={finding} />
        <h3 className="h2">{finding.title}</h3>
        <p className="text-text-secondary">{finding.summary}</p>
        <Part title="In your agreement">
          <ClauseQuote text={`${finding.clause} ${finding.quote}`} />
        </Part>
      </div>
      <Part title="Why">
        <p>{finding.why}</p>
      </Part>
      {finding.total && (
        <Part title="The numbers">
          <Numbers finding={finding} />
        </Part>
      )}
      <Part
        title="Official source"
        className="items-start rounded-lg border border-border px-5 py-4"
      >
        <span className="inline-flex min-h-6 items-center rounded-sm border border-border px-2 text-[13px]/[18px] font-semibold text-text-secondary">
          {source.level}
        </span>
        <p className="font-serif text-[16px]/[26px]">“{source.quote}”</p>
        <p className="small">
          {source.link_text} ({source.url})
        </p>
      </Part>
      <Part title="What to do">
        <p>{finding.what_to_do}</p>
      </Part>
    </article>
  );
}

function Part({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={clsx("flex break-inside-avoid flex-col gap-2", className)}
    >
      <h4 className="h3">{title}</h4>
      {children}
    </section>
  );
}

/** Today, also when the report has been open since yesterday. */
function PrintedOn() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const update = () => flushSync(() => setNow(new Date()));
    window.addEventListener("beforeprint", update);
    return () => window.removeEventListener("beforeprint", update);
  }, []);
  return (
    <p className="small text-text-secondary">
      Printed on {now.toLocaleDateString("en-GB", { dateStyle: "long" })}
    </p>
  );
}
