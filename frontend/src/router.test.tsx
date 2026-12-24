import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import sample from "../../samples/example-agreement.json";
import { routeTree } from "./router";

vi.mock("./features/pdf/open-pdf", () => ({
  openPdf: async (name: string) => ({ name, pdf: {}, pages: [] }),
}));

class IdleObserver {
  observe() {}
  disconnect() {}
}

function open(path: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", () => new EventTarget());
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) =>
      Response.json(
        request.url.includes("/api/samples/")
          ? sample
          : { last_checked: "2026-01-02", paused_rules: [] },
      ),
    ),
  );
  vi.stubGlobal("ResizeObserver", IdleObserver);
  vi.stubGlobal("IntersectionObserver", IdleObserver);
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test.each([
  ["/", "Check your tenancy agreement against 5 renting rules"],
  ["/start/1", "Eligibility question"],
  ["/start/4", "Eligibility question"],
  ["/start/not-suitable?reason=lodger", "Not suitable"],
  ["/check/upload", "Upload"],
  ["/check/facts/1", "Fact question"],
  ["/check/facts/5", "Fact question"],
  ["/check/answers", "Check your answers"],
  ["/check/running", "Checking"],
  // With no report and no answers, it starts at the first question.
  ["/report", "Eligibility question"],
  ["/report/findings", "Eligibility question"],
  ["/report?example=true", "Example report"],
  ["/report/findings?example=true", "Example report"],
  ["/report/findings/r9-4.1?example=true", "Example report"],
  ["/report/document?example=true", "Example report"],
  ["/report/next-steps?example=true", "Example report"],
  ["/ask", "Ask a question"],
  ["/example", "Example report"],
  ["/report-a-problem", "Report a problem"],
  ["/start/5", "Page not found"],
  ["/check/facts/6", "Page not found"],
  ["/report/nothing", "Page not found"],
  ["/nothing", "Page not found"],
])("%s shows %s", async (path, heading) => {
  open(path);
  // The report has a second one, for paper.
  const [title] = await screen.findAllByRole("heading", { level: 1 });
  expect(title?.textContent).toBe(heading);
});

test("Home shows the date from /api/status", async () => {
  open("/");
  expect(
    await screen.findByText(/Rules last checked on 2 January 2026\.$/),
  ).toBeTruthy();
});
