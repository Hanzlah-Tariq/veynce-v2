import { Collapsible } from "@base-ui/react/collapsible";
import { useQuery } from "@tanstack/react-query";
import { Link, Navigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { statusQuery } from "../../api/status";
import { setReportView } from "../../stores/ui";
import { buttonClass } from "../../ui/button";
import { CalculationTable } from "../../ui/calculation-table";
import { ClauseQuote } from "../../ui/clause-quote";
import { CopyButton } from "../../ui/copy-button";
import { longDate } from "../../ui/format";
import { SourceBlock } from "../../ui/source-block";
import { TextLink } from "../../ui/text-link";
import { FindingTags } from "./findings-list";
import { type Finding, useReport } from "./use-report";

export function FindingDetail({ id }: { id: string }) {
  const { findings } = useReport();
  const { data: status } = useQuery(statusQuery);
  const index = findings.findIndex((finding) => finding.id === id);
  const finding = findings[index];

  useEffect(() => {
    setReportView({ active: { id } });
  }, [id]);

  if (!finding) return <Navigate to="/report/findings" replace />;
  const { source } = finding;
  const checkedOn = status && longDate(status.last_checked);

  return (
    <article className="flex flex-col gap-6">
      <TextLink to="/report/findings" variant="back" className="self-start">
        All findings
      </TextLink>
      <div className="flex flex-col gap-3">
        <FindingTags finding={finding} />
        <h2 className="h2">{finding.title}</h2>
        <p className="text-text-secondary">{finding.summary}</p>
      </div>
      <Part title="In your agreement">
        <ClauseQuote text={`${finding.clause} ${finding.quote}`} />
        <Link
          to="/report/document"
          resetScroll={false}
          className="hit-44 self-start text-brand underline decoration-1 underline-offset-3 hover:decoration-3 lg:hidden"
        >
          Show in document
        </Link>
      </Part>
      <Part title="Why">
        <p>{finding.why}</p>
      </Part>
      {finding.total && (
        <Part title="The numbers">
          <Numbers finding={finding} />
        </Part>
      )}
      <SourceBlock
        level={source.level}
        quote={source.quote}
        title={source.link_text}
        url={source.url}
        host={new URL(source.url).host.replace(/^www\./, "")}
        checkedOn={checkedOn}
      />
      <section className="flex flex-col gap-3 rounded-xl bg-brand-tint px-6 py-5">
        <h3 className="h3">What to do</h3>
        <p>{finding.what_to_do}</p>
        {finding.question && (
          <div className="flex flex-col items-start gap-2">
            <p className="caption">Question for your landlord</p>
            <p className="small">{finding.question}</p>
            <CopyButton text={finding.question} label="Copy question" />
          </div>
        )}
      </section>
      <HowWeCheck finding={finding} checkedOn={checkedOn} />
      <Pager
        index={index}
        total={findings.length}
        previous={findings.at(index - 1)?.id ?? id}
        next={findings[(index + 1) % findings.length]?.id ?? id}
      />
    </article>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="h3">{title}</h3>
      {children}
    </section>
  );
}

export function Numbers({ finding }: { finding: Finding }) {
  const { numbers, total } = finding;
  if (!total) return null;
  const over = total.label === "Over the limit";
  return (
    <CalculationTable
      rows={numbers}
      total={{ ...total, result: over ? "over" : "under" }}
    />
  );
}

function HowWeCheck({
  finding: { rules, source },
  checkedOn,
}: {
  finding: Finding;
  checkedOn?: string;
}) {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger className="flex min-h-11 w-full items-center text-left font-semibold text-brand">
        How we check this
      </Collapsible.Trigger>
      <Collapsible.Panel className="small mt-2 flex flex-col gap-2">
        <p>
          Rule:{" "}
          {rules.map(({ id, name }) => `${name} · ID ${id}`).join(", and ")}
        </p>
        <p>
          Source:{" "}
          <TextLink href={source.url} newTab>
            {source.title}
          </TextLink>{" "}
          ({source.site}) · {source.level}
          {source.updated && ` · page last updated ${longDate(source.updated)}`}
        </p>
        {checkedOn && <p>We last checked this rule on {checkedOn}.</p>}
        <p className="text-text-secondary">
          Code compares your agreement with the rule, using the facts you
          confirmed. The AI only found the clause and wrote this explanation. It
          never decides the result.
        </p>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

function Pager(props: {
  index: number;
  total: number;
  previous: string;
  next: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 lg:hidden">
      <Link
        to="/report/findings/$id"
        params={{ id: props.previous }}
        resetScroll={false}
        className={buttonClass("secondary", "md")}
      >
        <ChevronLeft aria-hidden="true" size={16} strokeWidth={2.5} />
        Previous
      </Link>
      <span className="small text-text-secondary">
        {props.index + 1} of {props.total}
      </span>
      <Link
        to="/report/findings/$id"
        params={{ id: props.next }}
        resetScroll={false}
        className={buttonClass("secondary", "md")}
      >
        Next
        <ChevronRight aria-hidden="true" size={16} strokeWidth={2.5} />
      </Link>
    </div>
  );
}
