import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { router } from "./router";
import "./theme/index.css";

const root = document.getElementById("root");
if (!root) throw new Error("No #root element");

const queryClient = new QueryClient();

if (import.meta.env.DEV) {
  const { showReportState } = await import("./features/report/dev-states");
  await showReportState(queryClient);
}

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
