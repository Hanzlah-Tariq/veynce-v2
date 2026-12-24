import { createRoute } from "@tanstack/react-router";
import { reportProblemLink } from "../features/layout/contact";
import { buttonClass } from "../ui/button";
import { useTitle } from "../ui/use-title";
import { rootRoute } from "./root";

function ReportProblemPage() {
  useTitle("Report a problem");
  return (
    <div className="narrow-width flex flex-col items-start gap-6">
      <h1 className="h1">Report a problem</h1>
      <p className="lead max-w-[600px]">
        Tell us what went wrong and on which page. Do not include text from your
        tenancy agreement or personal details, like your name or address.
      </p>
      <a
        href={reportProblemLink}
        className={`${buttonClass("primary")} max-sm:w-full`}
      >
        Email us
      </a>
    </div>
  );
}

export const reportProblemRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/report-a-problem",
  component: ReportProblemPage,
});
