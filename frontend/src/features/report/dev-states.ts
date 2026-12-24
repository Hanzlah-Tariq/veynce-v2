// Every report state, to compare with the canvas. Development only: open /report?state=fine.
// The names are in report-states.json, and stale and reloaded. The build leaves it out.
import type { QueryClient } from "@tanstack/react-query";
import { sampleQuery } from "../../api/sample";
import type { components } from "../../api/schema";
import { statusQuery } from "../../api/status";
import { useCheck } from "../../stores/check";
import { openPdf } from "../pdf/open-pdf";
import states from "./report-states.json";

type Report = components["schemas"]["Report"];

export async function showReportState(queryClient: QueryClient) {
  const name = new URLSearchParams(window.location.search).get("state");
  if (!name) return;

  // The PDF is always the example agreement, also where a state changes a clause's words.
  const sample = await queryClient.fetchQuery(sampleQuery);
  const { signed, report } = (
    states as unknown as Record<string, { signed: boolean; report: Report }>
  )[name] ?? { signed: false, report: sample.report };

  useCheck.setState({
    eligibility: { ...sample.answers, signed },
    facts: sample.facts,
    clauses: sample.clauses,
    report: name === "reloaded" ? null : report,
    document: await openPdf("sample-agreement.pdf", {
      url: "/samples/example-agreement.pdf",
    }),
  });
  if (name === "stale") {
    const nineDaysAgo = new Date(Date.now() - 9 * 24 * 60 * 60 * 1000);
    queryClient.setQueryData(
      statusQuery.queryKey,
      {
        last_checked: nineDaysAgo.toISOString().slice(0, 10),
        paused_rules: [],
      },
      { updatedAt: Number.MAX_SAFE_INTEGER }, // so it isn't fetched again
    );
  }
}
