import { queryOptions } from "@tanstack/react-query";
import { api } from "./client";

// Offline it fails at once, so the screen can say so. By default it would wait.
const loading = { retry: 1, networkMode: "always" } as const;

/** The example agreement: its clauses, answers, facts and stored report. */
export const sampleQuery = queryOptions({
  queryKey: ["sample"],
  queryFn: async () => {
    const { data } = await api.GET("/api/samples/{id}", {
      params: { path: { id: "example-agreement" } },
    });
    if (!data) throw new Error("GET /api/samples failed");
    return data;
  },
  ...loading,
});

export const samplePdfQuery = queryOptions({
  queryKey: ["sample-pdf"],
  queryFn: async () => {
    const { openPdf } = await import("../features/pdf/open-pdf");
    const name = "example-agreement.pdf";
    return openPdf(name, { url: `/samples/${name}` });
  },
  ...loading,
  staleTime: Number.POSITIVE_INFINITY,
  structuralSharing: false, // an open PDF is not plain data
});
