import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { routeTree } from "./router";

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
    vi.fn(async () =>
      Response.json({ last_checked: "2026-01-02", paused_rules: [] }),
    ),
  );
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
  ["/report", "Report overview"],
  ["/report/findings", "Findings"],
  ["/report/findings/r1", "Finding detail"],
  ["/report/document", "Document"],
  ["/report/next-steps", "Next steps"],
  ["/ask", "Ask a question"],
  ["/example", "Example report"],
  ["/report-a-problem", "Report a problem"],
  ["/start/5", "Page not found"],
  ["/check/facts/6", "Page not found"],
  ["/report/nothing", "Page not found"],
  ["/nothing", "Page not found"],
])("%s shows %s", async (path, heading) => {
  open(path);
  expect(
    await screen.findByRole("heading", { level: 1, name: heading }),
  ).toBeTruthy();
});

test("Home shows the date from /api/status", async () => {
  open("/");
  expect(
    await screen.findByText(/Rules last checked on 2 January 2026\.$/),
  ).toBeTruthy();
});
