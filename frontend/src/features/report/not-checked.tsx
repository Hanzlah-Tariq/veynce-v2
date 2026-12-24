import { useNavigate } from "@tanstack/react-router";
import { setReportView } from "../../stores/ui";
import { count } from "../../ui/format";
import { StatusTag } from "../../ui/status-tag";
import { LinkButton } from "../../ui/text-link";
import { type ReportData, useReport } from "./use-report";

type NotChecked = ReportData["summary"]["not_checked"][number];

/** Why a clause that a rule covers couldn't be checked. */
const failures: Partial<Record<NotChecked["reason"], string>> = {
  extraction_failed: "Extraction failed",
  not_enough_information: "Not enough information",
  out_of_scope: "Out of scope",
};

export const placeOf = ({ clause, topic, page, reason }: NotChecked) =>
  [`Clause ${clause}`, topic, `page ${page}`, failures[reason]]
    .filter(Boolean)
    .join(" · ");

const card =
  "flex flex-col items-start rounded-xl border border-border bg-surface px-5 py-4";

function Tags() {
  const { not_checked } = useReport().summary;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusTag status="none" />
      <span className="caption">{count(not_checked.length, "clause")}</span>
    </div>
  );
}

/** The card under the findings. */
export function NotCheckedSummary() {
  const navigate = useNavigate();
  const report = useReport();
  const { not_checked } = report.summary;
  if (not_checked.length === 0) return null;
  return (
    <div className={`${card} gap-2`}>
      <Tags />
      <p className="small text-text-secondary">{notCheckedLine(report)}</p>
      <LinkButton
        onClick={() => {
          setReportView({ filter: "none" });
          navigate({ to: "/report/findings", resetScroll: false });
        }}
      >
        Show the {count(not_checked.length, "clause")}
      </LinkButton>
    </div>
  );
}

export function notCheckedLine({ findings, summary }: ReportData) {
  const { counts, not_checked } = summary;
  const topics = not_checked
    .filter(({ reason }) => !failures[reason])
    .map(({ topic }) => topic);
  const one = not_checked.length === 1;
  const notFine = `Not checked does not mean ${one ? "it is" : "they are"} fine.`;
  if (topics.length === 0) return notFine;
  const outside =
    findings.length === 0 && topics.length === counts.clauses
      ? `All ${count(topics.length, "clause")}`
      : listed([...new Set(topics)]);
  return `${outside} ${topics.length === 1 ? "is" : "are"} outside the 5 rules. ${notFine}`;
}

/** Late rent interest, pets and repairs. */
function listed(topics: string[]) {
  const words = topics.map((topic, index) =>
    index ? topic.charAt(0).toLowerCase() + topic.slice(1) : topic,
  );
  const last = words.pop();
  return words.length ? `${words.join(", ")} and ${last}` : last;
}

/** Every clause we didn't check, under the Not checked filter. */
export function NotCheckedList() {
  const navigate = useNavigate();
  const { not_checked } = useReport().summary;
  return (
    <section aria-labelledby="not-checked" className={`${card} gap-3`}>
      <Tags />
      <h3 id="not-checked" className="h3">
        We didn’t check these clauses
      </h3>
      <p className="small text-text-secondary">
        Not checked does not mean they are fine.
      </p>
      <ul className="w-full">
        {not_checked.map((clause) => (
          <li
            key={clause.clause}
            className="flex flex-wrap items-center justify-between gap-2 border-border border-t py-3"
          >
            <span>{placeOf(clause)}</span>
            {/* Without its place in the PDF there is nothing to show. */}
            {clause.reason !== "extraction_failed" && (
              <LinkButton
                onClick={() => {
                  setReportView({ active: { id: clause.clause } });
                  navigate({ to: "/report/document", resetScroll: false });
                }}
              >
                Show in document
                <span className="sr-only">, clause {clause.clause}</span>
              </LinkButton>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
