import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { Printer } from "lucide-react";
import { statusQuery } from "../../api/status";
import { Banner } from "../../ui/banner";
import { Button, buttonClass } from "../../ui/button";
import { count, longDate } from "../../ui/format";
import { type Status, statuses } from "../../ui/status-tag";
import { CountChipGroup } from "./count-chip-group";
import { useReport } from "./use-report";

const looks = {
  critical: ["crit", "border-status-critical-line bg-status-critical-bg"],
  warning: ["warn", "border-status-warning-line bg-status-warning-bg"],
  fine: ["ok", "border-status-success-line bg-status-success-bg"],
  some: ["none", "border-status-none-line bg-status-none-bg"],
  none: ["none", "border-status-none-line bg-status-none-bg"],
} as const satisfies Record<string, [Status, string]>;

export const scopeLine =
  "We check 5 rules from the Renters' Rights Act and the Tenant Fees Act. England only.";

/** The verdict's colours, icon and sentence, on the screen and on paper. */
export function verdictLook(key: keyof typeof looks) {
  const [status, box] = looks[key];
  // Some rules that look fine get the tick, in neutral colours.
  const { Icon } = statuses[key === "some" ? "ok" : status];
  return { Icon, text: statuses[status].text, box };
}

export function VerdictSentence() {
  const { verdict } = useReport().summary;
  const { Icon, text } = verdictLook(verdict.key);
  return (
    <div className="flex items-start gap-4">
      <Icon aria-hidden="true" size={32} className={clsx("flex-none", text)} />
      <div className="flex flex-col gap-1">
        <h2 className="verdict-title">{verdict.title}</h2>
        <p className="text-text-secondary">{verdict.line}</p>
      </div>
    </div>
  );
}

export function VerdictCard() {
  const { example, fileName, summary } = useReport();
  const { data: status } = useQuery(statusQuery);
  const { key } = summary.verdict;
  return (
    <section
      className={clsx(
        "flex flex-col gap-4 rounded-xl border px-8 py-6 max-sm:p-5",
        verdictLook(key).box,
      )}
    >
      {status && <RulesOutOfDate lastChecked={status.last_checked} />}
      <VerdictSentence />
      {(key === "critical" || key === "warning") && <CountChipGroup />}
      <div className="small flex flex-wrap gap-x-4 gap-y-1 text-text-secondary">
        <span>
          {fileName} · {count(summary.counts.clauses, "clause")}
        </span>
        {status && (
          <span>Rules checked on {longDate(status.last_checked)}</span>
        )}
        <span>{scopeLine}</span>
        <span>Information, not legal advice.</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {/* The example must not open the renter's own answers. */}
        {!example && (
          <Link to="/check/answers" className={buttonClass("tertiary", "md")}>
            Edit facts
          </Link>
        )}
        <Button variant="secondary" size="md" onClick={() => window.print()}>
          <Printer aria-hidden="true" size={18} />
          Print or save as PDF
        </Button>
      </div>
    </section>
  );
}

const day = 24 * 60 * 60 * 1000;

function RulesOutOfDate({ lastChecked }: { lastChecked: string }) {
  const days = Math.floor((Date.now() - Date.parse(lastChecked)) / day);
  if (days <= 7) return null;
  return (
    <Banner
      tone="warning"
      title={`Rules last checked ${days} days ago.`}
      text="The law may have changed since. Check GOV.UK before relying on this report."
    />
  );
}
