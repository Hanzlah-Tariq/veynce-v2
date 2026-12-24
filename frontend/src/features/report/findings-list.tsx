import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import { setReportView, useUi } from "../../stores/ui";
import { Button, buttonClass } from "../../ui/button";
import { count } from "../../ui/format";
import { StatusTag, statuses, Tag } from "../../ui/status-tag";
import { LinkButton } from "../../ui/text-link";
import { CountChipGroup } from "./count-chip-group";
import { NextStepsTeaser } from "./next-steps-teaser";
import { NotCheckedList, NotCheckedSummary } from "./not-checked";
import { RulesList } from "./rules-list";
import {
  type Finding,
  isRechecking,
  statusOf,
  useActiveId,
  useReport,
} from "./use-report";

/** The findings by status, most serious first. Phones show the first 3 on the overview. */
export function FindingsList({ variant }: { variant: "overview" | "full" }) {
  const { findings, summary } = useReport();
  const { counts } = summary;
  const filter = useUi((state) => state.report.filter);
  const activeId = useActiveId();
  const overview = variant === "overview";
  const shown = findings.filter(
    ({ label }) => !filter || statusOf[label] === filter,
  );
  const onlyDesktop = (finding: Finding) =>
    overview && findings.indexOf(finding) >= 3;
  const showAll = () => setReportView({ filter: null });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="h3">Findings</h2>
        <p className="small text-text-secondary">
          {counts.red + counts.amber} to check · {counts.green} passed
        </p>
      </div>
      {!overview && (
        <div className="lg:hidden">
          <CountChipGroup />
        </div>
      )}
      {filter && (
        <p className="small text-text-secondary">
          Showing one result type.{" "}
          <LinkButton onClick={showAll}>Show all findings</LinkButton>
        </p>
      )}
      <p role="status" className="sr-only">
        {filterStatus(filter === "none" ? counts.not_checked : shown.length)}
      </p>
      {filter === "none" && <NotCheckedList />}
      {filter && filter !== "none" && shown.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-surface px-5 py-4">
          <p className="font-semibold">Nothing matches this filter.</p>
          <Button variant="secondary" size="md" onClick={showAll}>
            Show all
          </Button>
        </div>
      )}
      {(["red", "amber", "green"] as const).map((label) => {
        const group = shown.filter((finding) => finding.label === label);
        if (group.length === 0) return null;
        return (
          <div
            key={label}
            className={clsx(
              "flex flex-col gap-3",
              group.every(onlyDesktop) && "max-lg:hidden",
            )}
          >
            <h3 className="text-[13px]/[18px] font-semibold tracking-[0.04em] text-text-secondary uppercase">
              {statuses[statusOf[label]].label}
            </h3>
            {group.map((finding) => (
              <FindingCard
                key={finding.id}
                finding={finding}
                selected={finding.id === activeId}
                className={onlyDesktop(finding) ? "max-lg:hidden" : undefined}
              />
            ))}
          </div>
        );
      })}
      {overview && findings.length > 0 && (
        <Link
          to="/report/findings"
          resetScroll={false}
          className={clsx(
            buttonClass("secondary"),
            "self-start max-sm:w-full lg:hidden",
          )}
        >
          See all findings
        </Link>
      )}
      <NotCheckedSummary />
      <RulesList />
      {overview && <NextStepsTeaser />}
    </div>
  );

  function filterStatus(n: number) {
    if (filter === "none") return `Showing ${count(n, "clause")}`;
    if (!filter) return "";
    return n ? `Showing ${count(n, "result")}` : "Nothing matches this filter";
  }
}

/** The finding's tags and its place in the agreement. */
export function FindingTags({ finding }: { finding: Finding }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusTag status={statusOf[finding.label]} />
      {isRechecking(finding) && (
        <Tag className="bg-status-none-bg pl-2 text-status-none">
          Being re-checked
        </Tag>
      )}
      <span className="caption">
        Clause {finding.clause} · page {finding.page}
      </span>
    </div>
  );
}

function FindingCard({
  finding,
  selected,
  className,
}: {
  finding: Finding;
  selected: boolean;
  className?: string;
}) {
  return (
    <Link
      to="/report/findings/$id"
      params={{ id: finding.id }}
      resetScroll={false}
      className={clsx(
        "block rounded-xl bg-surface",
        selected
          ? "border-2 border-brand px-[19px] py-[15px] shadow-elevation-1"
          : "border border-border px-5 py-4 hover:border-border-input",
        className,
      )}
    >
      <FindingTags finding={finding} />
      <p className="finding-title">{finding.title}</p>
      <p className="text-text-secondary">{finding.summary}</p>
    </Link>
  );
}
