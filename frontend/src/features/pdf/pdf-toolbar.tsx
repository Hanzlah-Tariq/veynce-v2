import { Toolbar } from "@base-ui/react/toolbar";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { setReportView, useUi } from "../../stores/ui";
import { iconButtonClass } from "../../ui/button";

const zooms = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

type PdfToolbarProps = {
  /** Above the page on desktop, in the bar at the bottom below 1024 px. */
  variant: "top" | "bottom";
  pageCount: number;
};

export function PdfToolbar({ variant, pageCount }: PdfToolbarProps) {
  const page = useUi((state) => state.report.page);
  const zoom = useUi((state) => state.report.zoom);
  const percent = `${zoom * 100}%`;
  const pageOf = `Page ${page} of ${pageCount}`;

  const zoomOut = { to: zooms.findLast((step) => step < zoom) };
  const zoomIn = { to: zooms.find((step) => step > zoom) };
  const zoomButton = (
    label: string,
    to: number | undefined,
    icon: ReactNode,
  ) => (
    <PdfButton
      label={label}
      small={variant === "top"}
      disabled={to === undefined}
      onClick={() => setReportView({ zoom: to })}
    >
      {icon}
    </PdfButton>
  );
  const pageButton = (label: string, to: number, icon: ReactNode) => (
    <PdfButton
      label={label}
      disabled={to < 1 || to > pageCount}
      onClick={() => setReportView({ goTo: { page: to } })}
    >
      {icon}
    </PdfButton>
  );

  if (variant === "top") {
    return (
      <Toolbar.Root
        aria-label="PDF controls"
        className="flex items-center gap-2"
      >
        {zoomButton("Zoom out", zoomOut.to, "−")}
        <span role="status" className="tabular-nums">
          {percent}
        </span>
        {zoomButton("Zoom in", zoomIn.to, "+")}
        <span className="ml-2 whitespace-nowrap">{pageOf}</span>
      </Toolbar.Root>
    );
  }
  return (
    <Toolbar.Root
      aria-label="PDF controls"
      className="flex items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2">
        {pageButton("Previous page", page - 1, <ChevronLeft size={20} />)}
        <span className="small whitespace-nowrap tabular-nums">{pageOf}</span>
        {pageButton("Next page", page + 1, <ChevronRight size={20} />)}
      </div>
      <div className="flex items-center gap-2">
        {zoomButton("Zoom out", zoomOut.to, <Minus size={20} />)}
        {zoomButton("Zoom in", zoomIn.to, <Plus size={20} />)}
      </div>
      <span role="status" className="sr-only">
        Zoom {percent}
      </span>
    </Toolbar.Root>
  );
}

function PdfButton({
  label,
  small = false,
  disabled,
  onClick,
  children,
}: {
  label: string;
  small?: boolean;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Toolbar.Button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`${iconButtonClass} text-text data-disabled:cursor-not-allowed data-disabled:text-disabled-text ${small ? "hit-44 h-9! min-w-9!" : ""}`}
    >
      {children}
    </Toolbar.Button>
  );
}
