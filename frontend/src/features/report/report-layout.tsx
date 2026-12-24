import { Tabs } from "@base-ui/react/tabs";
import { useQuery } from "@tanstack/react-query";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useSearch,
} from "@tanstack/react-router";
import clsx from "clsx";
import { MessageCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { samplePdfQuery, sampleQuery } from "../../api/sample";
import { useCheck } from "../../stores/check";
import { resetReportView, setReportView } from "../../stores/ui";
import { Banner } from "../../ui/banner";
import { Button, buttonClass } from "../../ui/button";
import { Skeleton } from "../../ui/skeleton";
import { useDesktop } from "../../ui/use-desktop";
import { useTitle } from "../../ui/use-title";
import { askNewCheck } from "../layout/new-check-dialog";
import { PdfViewer } from "../pdf/pdf-viewer";
import { DocumentBar } from "./document-bar";
import { PrintReport } from "./print-report";
import { ReportTabs } from "./report-tabs";
import { StickyBar } from "./sticky-bar";
import {
  isRechecking,
  marksOf,
  ReportContext,
  type ReportData,
  useActiveId,
  useReport,
} from "./use-report";
import { VerdictCard } from "./verdict-card";

/** Screens 8 to 12, for the renter's own report or the example. */
export function ReportLayout() {
  const { example } = useSearch({ from: "/report" });
  return example ? <ExampleReport /> : <OwnReport />;
}

function OwnReport() {
  const { eligibility, document, clauses, report } = useCheck();
  if (!eligibility)
    return <Navigate to="/start/$step" params={{ step: "1" }} replace />;
  if (!report || !document) return <ReportReloadedState />;
  return (
    <ReportScreens
      title="Your report"
      report={{
        example: false,
        signed: eligibility.signed,
        fileName: document.name,
        document,
        clauses,
        ...report,
      }}
    />
  );
}

function ReportReloadedState() {
  useTitle("Your answers are still here");
  return (
    <div className="narrow-width flex flex-col gap-6">
      <h1 className="h1">Your answers are still here</h1>
      <p className="lead max-w-[600px]">
        To see your report again, choose your PDF again. We will check it with
        the answers you gave.
      </p>
      <Link
        to="/check/upload"
        className={clsx(buttonClass("primary"), "self-start max-sm:w-full")}
      >
        Choose your PDF
      </Link>
    </div>
  );
}

function ExampleReport() {
  const title = "Example report";
  useTitle(title);
  const sample = useQuery(sampleQuery);
  const pdf = useQuery(samplePdfQuery);

  // What was marked here means nothing in the renter's own report.
  useEffect(() => resetReportView, []);

  if (sample.data && !pdf.isError) {
    const { answers, clauses, report } = sample.data;
    return (
      <ReportScreens
        title={title}
        report={{
          example: true,
          signed: answers.signed,
          fileName: "example-agreement.pdf",
          document: pdf.data,
          clauses,
          ...report,
        }}
      />
    );
  }
  return (
    <div className="flex flex-col gap-8">
      <h1 className="h1">{title}</h1>
      {sample.isError || pdf.isError ? (
        <Banner
          tone="offline"
          title="We could not load the example"
          text="Check your connection and try again."
          action={
            <Button
              loading={sample.isFetching || pdf.isFetching}
              onClick={() => {
                if (sample.isError) sample.refetch();
                if (pdf.isError) pdf.refetch();
              }}
            >
              Try again
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[5fr_7fr]">
          <p role="status" className="sr-only">
            Loading
          </p>
          <Skeleton variant="findings" />
          <div className="max-lg:hidden">
            <Skeleton variant="pdf-page" />
          </div>
        </div>
      )}
    </div>
  );
}

function ReportScreens({
  title,
  report,
}: {
  title: string;
  report: ReportData;
}) {
  useTitle(title);
  const desktop = useDesktop();
  const pathname = useLocation({ select: (location) => location.pathname });
  const view = pathname.split("/")[2] || "overview";
  const isDetail = /^\/report\/findings\/./.test(pathname);
  const panel = useRef<HTMLDivElement>(null);
  const lastPathname = useRef(pathname);

  // Another screen of the report starts at its top, but the header and the verdict stay in place.
  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    if (view === "overview" || view === "next-steps")
      setReportView({ filter: null });
    if (!panel.current) return;
    if (!document.activeElement?.matches("[role=tab]"))
      panel.current.focus({ preventScroll: true });
    // The PDF scrolls to the marked clause itself.
    const isHidden = panel.current.getBoundingClientRect().top < 124;
    if (isHidden && (desktop || view !== "document"))
      panel.current.scrollIntoView();
  }, [pathname, desktop, view]);

  const screen = (
    <Tabs.Panel
      ref={panel}
      value={desktop && view !== "next-steps" ? "findings" : view}
      tabIndex={-1}
      className="shadow-none outline-none"
    >
      <Outlet />
    </Tabs.Panel>
  );

  return (
    <ReportContext value={report}>
      <Tabs.Root
        value={desktop && view !== "next-steps" ? "findings" : view}
        className="flex flex-col gap-8 print:hidden"
      >
        {!desktop && <ReportTabs variant="phone" />}
        <ReportHeader title={title} />
        {report.example && <ExampleBanner />}
        <GuidanceBanner />
        {(desktop || view === "overview") && <VerdictCard />}
        {desktop ? (
          <Group style={{ overflow: "visible" }}>
            <Panel
              defaultSize="41.667%"
              minSize="30%"
              style={{ overflow: "visible" }}
            >
              <div className="flex flex-col gap-6">
                <ReportTabs variant="pane" />
                {screen}
              </div>
            </Panel>
            {/* The gap between the panes: drag it, or use the arrow keys. */}
            <Separator
              aria-label="Resize the PDF"
              className="relative w-6 rounded-sm after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full hover:after:bg-border-input focus-visible:after:bg-border-input data-[separator=active]:after:bg-brand"
            />
            <Panel minSize="30%" style={{ overflow: "visible" }}>
              <div className="sticky top-21 flex max-h-[calc(100vh-108px)] flex-col">
                <ReportPdf variant="pane" />
              </div>
            </Panel>
          </Group>
        ) : (
          screen
        )}
        {!desktop && !isDetail && view !== "document" && <AskBar />}
        {!desktop && view === "document" && <DocumentBar />}
      </Tabs.Root>
      <PrintReport />
    </ReportContext>
  );
}

function ReportHeader({ title }: { title: string }) {
  const { fileName, signed } = useReport();
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="h1">{title}</h1>
        <p className="text-text-secondary max-lg:small">
          {fileName} · {signed ? "signed" : "not signed yet"}
        </p>
      </div>
      <AskLink className="min-h-11! px-4! max-lg:hidden" />
    </div>
  );
}

function AskLink({ className }: { className: string }) {
  return (
    <Link to="/ask" className={clsx(buttonClass("secondary"), className)}>
      <MessageCircle aria-hidden="true" size={18} />
      Ask about this agreement
    </Link>
  );
}

const AskBar = () => (
  <StickyBar>
    <AskLink className="w-full" />
  </StickyBar>
);

const ExampleBanner = () => (
  <Banner
    tone="info"
    title="This is an example report."
    text="It uses a sample agreement, not a real tenancy."
    action={
      <Link
        to="/start/$step"
        params={{ step: "1" }}
        onClick={askNewCheck}
        className={clsx(buttonClass("secondary", "md"), "max-sm:w-full")}
      >
        Check your own agreement
      </Link>
    }
  />
);

/** What a changed source is about: "guidance on deposits", "deposit findings". */
const subjects = {
  R1: ["rent rises", "rent rise"],
  R2a: ["rent in advance", "rent in advance"],
  R6: ["rent rises", "rent rise"],
  R9: ["deposits", "deposit"],
  R12: ["rent periods", "rent period"],
} as const;

function GuidanceBanner() {
  const paused = useReport()
    .findings.filter(isRechecking)
    .flatMap(({ rules }) => rules.filter(({ rechecking }) => rechecking));
  const about = [...new Set(paused.map(({ id }) => subjects[id][0]))];
  const kinds = [...new Set(paused.map(({ id }) => subjects[id][1]))];
  if (about.length === 0) return null;
  const rules = about.length === 1 ? "this rule" : "these rules";
  const it = about.length === 1 ? "it is" : "they are";
  return (
    <Banner
      tone="warning"
      title={`The official guidance on ${about.join(" and ")} changed recently.`}
      text={`We are re-checking ${rules}, so ${kinds.join(" and ")} findings show Check this until ${it} done.`}
    />
  );
}

/** The PDF with every clause marked. Choosing a clause opens its finding. */
export function ReportPdf({ variant }: { variant: "pane" | "full" }) {
  const report = useReport();
  const activeId = useActiveId();
  const navigate = useNavigate();
  return (
    <>
      {report.example && (
        <p className="caption mb-2">Example agreement – not a real tenancy</p>
      )}
      <PdfViewer
        variant={variant}
        file={report.document}
        marks={marksOf(report)}
        activeId={activeId}
        onSelect={(id) => {
          setReportView({ active: { id } });
          // On a phone the bar at the bottom shows the finding and opens it.
          if (variant === "pane")
            navigate({
              to: "/report/findings/$id",
              params: { id },
              resetScroll: false,
            });
        }}
      />
    </>
  );
}
