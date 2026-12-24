import clsx from "clsx";
import { type Status, statuses } from "../../ui/status-tag";
import { type Box, toViewport } from "./read-pdf";

/** A clause to mark. With no findings it is a clause we didn't check. */
export type Mark = {
  clause: string;
  boxes: Box[];
  /** Most serious first. Two rules can each have a finding on one clause. */
  findings: { id: string; status: Status; topic: string }[];
};

const looks: Record<Status, { line: string; label: string }> = {
  crit: {
    line: "bg-highlight-critical shadow-[inset_0_-2px_0_var(--color-highlight-critical-line)]",
    label: "bg-paper-critical-bg text-paper-critical",
  },
  warn: {
    line: "bg-highlight-warning shadow-[inset_0_-2px_0_var(--color-highlight-warning-line)]",
    label: "bg-paper-warning-bg text-paper-warning",
  },
  ok: {
    line: "bg-highlight-success shadow-[inset_0_-2px_0_var(--color-highlight-success-line)]",
    label: "bg-paper-success-bg text-paper-success",
  },
  none: { line: "", label: "bg-paper-none-bg text-paper-none" },
};

type HighlightLayerProps = {
  marks: Mark[];
  page: number;
  /** The page's size on screen. */
  width: number;
  height: number;
  activeId?: string;
  onSelect: (id: string) => void;
};

export function HighlightLayer({
  marks,
  page,
  width,
  height,
  activeId,
  onSelect,
}: HighlightLayerProps) {
  // Labels shrink with the page on a phone, so they fit between the clauses.
  const fontSize = Math.min(13, Math.max(10, (13 * width) / 600));
  const labelSpace = Math.ceil(fontSize * 1.7) + 4;

  return marks.map(({ clause, boxes, findings }) => {
    const lines = boxes
      .filter((box) => box.page === page)
      .map((box) => toViewport(box, { width, height }));
    const last = lines.at(-1);
    if (!last) return null;

    const above = findings.length ? labelSpace : 0;
    const left = Math.min(...lines.map((line) => line.left)) - 4;
    const top = Math.min(...lines.map((line) => line.top)) - 2 - above;
    const right = Math.max(...lines.map((line) => line.left + line.width)) + 4;
    const bottom = Math.max(...lines.map((line) => line.top + line.height)) + 2;
    const isActive =
      activeId === clause || findings.some(({ id }) => id === activeId);

    return (
      <div
        key={clause}
        data-clause={clause}
        data-active={isActive || undefined}
        className="absolute"
        style={{ left, top, width: right - left, height: bottom - top }}
      >
        {isActive && <Outline lines={lines} left={left} top={top} />}
        {lines.map((line) => (
          <span
            key={line.top}
            className={clsx(
              "absolute rounded-[3px]",
              looks[findings[0]?.status ?? "none"].line,
            )}
            style={{
              left: line.left - 4 - left,
              top: line.top - 2 - top,
              width: line.width + 8,
              height: line.height + 4,
            }}
          />
        ))}
        <div className="flex gap-1 whitespace-nowrap" style={{ fontSize }}>
          {findings.map(({ id, status, topic }, index) => {
            const { Icon, label } = statuses[status];
            return (
              <button
                key={id}
                type="button"
                data-mark={id}
                onClick={() => onSelect(id)}
                className={clsx(
                  "inline-flex items-center gap-1 rounded-sm px-[0.6em] py-[0.15em] font-bold leading-[1.4]",
                  looks[status].label,
                  // The first button also covers the words of the clause.
                  index === 0 ? "after:absolute after:inset-0" : "relative",
                )}
              >
                <Icon aria-hidden="true" size="0.92em" strokeWidth={2.5} />
                {label} · {topic}
                <span className="sr-only">, clause {clause}</span>
              </button>
            );
          })}
        </div>
        {findings.length === 0 && (
          <span
            className={clsx(
              "absolute whitespace-nowrap rounded-sm px-[0.6em] font-semibold leading-[1.5]",
              looks.none.label,
            )}
            style={
              // After the last word, or on the next line if there is no room.
              last.left + last.width + 6 + fontSize * 7.6 < width
                ? {
                    fontSize,
                    left: last.left + last.width + 6 - left,
                    top: last.top + last.height / 2 - fontSize * 0.75 - top,
                  }
                : { fontSize, left: 4, top: last.top + last.height - top }
            }
          >
            {statuses.none.label}
          </span>
        )}
      </div>
    );
  });
}

/** One outline around all lines: dark shapes, then white ones on top. Multiply keeps only the dark edge. */
function Outline({
  lines,
  left,
  top,
}: {
  lines: ReturnType<typeof toViewport>[];
  left: number;
  top: number;
}) {
  return (
    <div className="absolute inset-0 mix-blend-multiply">
      {(["bg-paper-active", "bg-paper"] as const).map((colour, inner) =>
        lines.map((line) => (
          <span
            key={line.top}
            className={clsx("absolute", colour)}
            style={{
              left: line.left - 9 + inner * 2 - left,
              top: line.top - 7 + inner * 2 - top,
              width: line.width + 18 - inner * 4,
              height: line.height + 14 - inner * 4,
              borderRadius: 8 - inner * 2,
            }}
          />
        )),
      )}
    </div>
  );
}
