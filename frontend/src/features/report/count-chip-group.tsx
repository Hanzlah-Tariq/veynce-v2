import { useLocation, useNavigate } from "@tanstack/react-router";
import { setReportView, useUi } from "../../stores/ui";
import { CountChip } from "../../ui/count-chip";
import { useReport } from "./use-report";

/** Filters the findings, and opens them from another screen. */
export function CountChipGroup() {
  const { counts } = useReport().summary;
  const filter = useUi((state) => state.report.filter);
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const chips = [
    ["crit", counts.red],
    ["warn", counts.amber],
    ["ok", counts.green],
    ["none", counts.not_checked],
  ] as const;
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields
    <div
      role="group"
      aria-label="Filter findings"
      className="flex flex-wrap gap-2"
    >
      {chips.map(([status, n]) => (
        <CountChip
          key={status}
          status={status}
          count={n}
          pressed={filter === status}
          onPressedChange={(pressed) => {
            setReportView({ filter: pressed ? status : null });
            if (pathname !== "/report/findings")
              navigate({ to: "/report/findings", resetScroll: false });
          }}
        />
      ))}
    </div>
  );
}
