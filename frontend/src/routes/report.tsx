import { createRoute, retainSearchParams } from "@tanstack/react-router";
import { NextStepsPanel } from "../features/next-steps/next-steps-panel";
import { FindingDetail } from "../features/report/finding-detail";
import { FindingsList } from "../features/report/findings-list";
import { ReportLayout, ReportPdf } from "../features/report/report-layout";
import { useDesktop } from "../ui/use-desktop";
import { rootRoute } from "./root";

export const reportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/report",
  // The example uses the same screens. The address says which report it is, so a reload keeps it.
  validateSearch: (search): { example?: true } =>
    search.example === true ? { example: true } : {},
  search: { middlewares: [retainSearchParams(["example"])] },
  component: ReportLayout,
});

export const overviewRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/",
  component: () => <FindingsList variant="overview" />,
});

export const findingsRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/findings",
  component: () => <FindingsList variant="full" />,
});

export const findingRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/findings/$id",
  component: function Finding() {
    return <FindingDetail id={findingRoute.useParams().id} />;
  },
});

export const documentRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/document",
  // On desktop the PDF is always beside the findings.
  component: function Document() {
    return useDesktop() ? (
      <FindingsList variant="full" />
    ) : (
      <ReportPdf variant="full" />
    );
  },
});

export const nextStepsRoute = createRoute({
  getParentRoute: () => reportRoute,
  path: "/next-steps",
  component: NextStepsPanel,
});
