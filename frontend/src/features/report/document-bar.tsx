import { Link } from "@tanstack/react-router";
import clsx from "clsx";
import type { ReactNode } from "react";
import { buttonClass } from "../../ui/button";
import { type Status, StatusTag } from "../../ui/status-tag";
import { PdfToolbar } from "../pdf/pdf-toolbar";
import { StickyBar } from "./sticky-bar";
import { statusOf, useActiveId, useReport } from "./use-report";

/** Under the PDF below 1024 px: the marked clause, and the page and zoom controls. */
export function DocumentBar() {
  const { document, findings, summary } = useReport();
  const activeId = useActiveId();
  const finding = findings.find(({ id }) => id === activeId);
  const unchecked = summary.not_checked.find(
    ({ clause }) => clause === activeId,
  );
  return (
    <StickyBar>
      {finding && (
        <Current status={statusOf[finding.label]} title={finding.title}>
          <Link
            to="/report/findings/$id"
            params={{ id: finding.id }}
            resetScroll={false}
            className={clsx(buttonClass("secondary", "md"), "flex-none")}
          >
            Back to finding
          </Link>
        </Current>
      )}
      {unchecked && <Current status="none" title={unchecked.topic} />}
      <PdfToolbar variant="bottom" pageCount={document?.pages.length ?? 1} />
    </StickyBar>
  );
}

function Current({
  status,
  title,
  children,
}: {
  status: Status;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col items-start gap-1">
        <StatusTag status={status} />
        <span className="small font-semibold">{title}</span>
      </div>
      {children}
    </div>
  );
}
