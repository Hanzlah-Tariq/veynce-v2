import { Tabs } from "@base-ui/react/tabs";
import { Link, type LinkProps } from "@tanstack/react-router";
import clsx from "clsx";
import { useUi } from "../../stores/ui";
import { useReport } from "./use-report";

/** Links, so each tab has its own address: 4 across the top under 1024 px, 2 in the left pane above. */
export function ReportTabs({ variant }: { variant: "phone" | "pane" }) {
  const { red, amber } = useReport().summary.counts;
  const headerHidden = useUi((state) => state.headerHidden);
  const findings = `Findings (${red + amber})`;

  if (variant === "pane") {
    const look =
      "mr-4 flex min-h-11 items-center px-1 py-3 border-b-3 border-transparent font-semibold text-text-secondary data-active:border-brand data-active:text-brand";
    return (
      <Tabs.List
        aria-label="Report sections"
        className="flex gap-2 border-border border-b"
      >
        <Tab to="/report/findings" value="findings" className={look}>
          {findings}
        </Tab>
        <Tab to="/report/next-steps" value="next-steps" className={look}>
          Next steps
        </Tab>
      </Tabs.List>
    );
  }

  const look =
    "flex min-h-12 flex-[1_0_auto] items-center justify-center whitespace-nowrap border-b-3 border-transparent px-3 py-3 font-semibold text-text-secondary -outline-offset-3! focus-visible:shadow-none data-active:border-brand data-active:text-brand max-sm:px-2 max-sm:text-[14px]";
  return (
    <Tabs.List
      aria-label="Report sections"
      data-report-tabs=""
      className={clsx(
        "sticky z-(--z-tabs) -mx-8 -mt-8 flex overflow-x-auto border-border border-b bg-surface transition-[top] duration-300 ease-out max-sm:-mx-4 max-sm:-mt-6 max-sm:-mb-2 short:static",
        headerHidden ? "top-0" : "top-17",
      )}
    >
      <Tab to="/report" value="overview" className={look}>
        Overview
      </Tab>
      <Tab to="/report/findings" value="findings" className={look}>
        {findings}
      </Tab>
      <Tab to="/report/next-steps" value="next-steps" className={look}>
        Next steps
      </Tab>
      <Tab to="/report/document" value="document" className={look}>
        PDF
      </Tab>
    </Tabs.List>
  );
}

type TabProps = {
  to: LinkProps["to"];
  value: string;
  className: string;
  children: React.ReactNode;
};

function Tab({ to, value, className, children }: TabProps) {
  return (
    <Tabs.Tab
      value={value}
      nativeButton={false}
      render={<Link to={to} resetScroll={false} />}
      className={className}
    >
      {children}
    </Tabs.Tab>
  );
}
