import { createContext, useContext } from "react";
import type { components } from "../../api/schema";
import { useUi } from "../../stores/ui";
import type { Status } from "../../ui/status-tag";
import type { Mark } from "../pdf/highlight-layer";
import type { PdfFile } from "../pdf/open-pdf";

type Schema = components["schemas"];
export type Finding = Schema["Finding"];

/** The report on screen: the renter's own, or the example. */
export type ReportData = {
  example: boolean;
  signed: boolean;
  fileName: string;
  /** Nothing while the PDF loads. */
  document?: PdfFile;
  clauses: Schema["Clause"][];
  findings: Finding[];
  summary: Schema["Summary"];
};

export const ReportContext = createContext<ReportData | null>(null);

export function useReport() {
  const report = useContext(ReportContext);
  if (!report) throw new Error("useReport needs a ReportContext");
  return report;
}

export const statusOf: Record<Finding["label"], Status> = {
  red: "crit",
  amber: "warn",
  green: "ok",
};

export const isRechecking = (finding: Finding) =>
  finding.rules.some((rule) => rule.rechecking);

/** What is marked in the PDF: a finding ID or a clause number. At first, the first finding. */
export function useActiveId() {
  const { findings } = useReport();
  const active = useUi((state) => state.report.active);
  return active?.id ?? findings[0]?.id;
}

/** Every clause to mark in the PDF: those with a finding, and those we didn't check. */
export function marksOf({ clauses, findings, summary }: ReportData): Mark[] {
  const unchecked = new Set(summary.not_checked.map(({ clause }) => clause));
  return clauses
    .map(({ ref, boxes }) => ({
      clause: ref,
      boxes,
      findings: findings
        .filter(({ clause }) => clause === ref)
        .map(({ id, label, topic }) => ({
          id,
          status: statusOf[label],
          topic,
        })),
    }))
    .filter(({ clause, findings }) => findings.length || unchecked.has(clause));
}
