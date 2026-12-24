import { Toggle } from "@base-ui/react/toggle";
import clsx from "clsx";
import { type Status, statuses } from "./status-tag";

type CountChipProps = {
  status: Status;
  count: number;
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
};

/** Filters the findings to one status. Hidden when there are none. */
export function CountChip({
  status,
  count,
  pressed,
  onPressedChange,
}: CountChipProps) {
  if (count === 0) return null;
  const { label, text } = statuses[status];
  return (
    <Toggle
      pressed={pressed}
      onPressedChange={onPressedChange}
      className={clsx(
        "inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 font-medium",
        pressed
          ? "border-2 border-brand bg-brand-tint"
          : "border border-border bg-surface",
      )}
    >
      <b className={clsx("font-bold tabular-nums", text)}>{count}</b>
      {label}
    </Toggle>
  );
}
