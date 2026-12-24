import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { components } from "../api/schema";
import type { PdfFile } from "../features/pdf/open-pdf";

type Schema = components["schemas"];

type Check = {
  /** The answers to the first 4 questions. */
  eligibility: Schema["Answers"] | null;
  facts: Schema["Facts"] | null;
  document: PdfFile | null;
  clauses: Schema["Clause"][];
  report: Schema["Report"] | null;
};

const empty: Check = {
  eligibility: null,
  facts: null,
  document: null,
  clauses: [],
  report: null,
};

/** The renter's own check. Only the answers survive a reload; the rest stays in memory. */
export const useCheck = create<Check>()(
  persist(() => empty, {
    name: "check",
    storage: createJSONStorage(() => sessionStorage),
    partialize: ({ eligibility, facts }) => ({ eligibility, facts }),
  }),
);

export const clearCheck = () => useCheck.setState(empty);
