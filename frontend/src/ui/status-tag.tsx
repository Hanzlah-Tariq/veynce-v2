import clsx from "clsx";
import {
  CircleCheck,
  CircleMinus,
  OctagonX,
  TriangleAlert,
} from "lucide-react";
import type { ReactNode } from "react";

/** The label, icon and colours of each status. */
export const statuses = {
  crit: {
    label: "Likely not allowed",
    Icon: OctagonX,
    text: "text-status-critical",
    background: "bg-status-critical-bg",
  },
  warn: {
    label: "Check this",
    Icon: TriangleAlert,
    text: "text-status-warning",
    background: "bg-status-warning-bg",
  },
  ok: {
    label: "Looks fine",
    Icon: CircleCheck,
    text: "text-status-success",
    background: "bg-status-success-bg",
  },
  none: {
    label: "Not checked",
    Icon: CircleMinus,
    text: "text-status-none",
    background: "bg-status-none-bg",
  },
};

export type Status = keyof typeof statuses;

/** The tag shape, for tags that are not a status. */
export function Tag({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex min-h-7 items-center gap-2 rounded-sm pr-3 text-[13px]/[18px] font-semibold",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusTag({ status }: { status: Status }) {
  const { label, Icon, text, background } = statuses[status];
  return (
    <Tag className={clsx("pl-2", text, background)}>
      <Icon aria-hidden="true" size={14} strokeWidth={2.25} />
      {label}
    </Tag>
  );
}
