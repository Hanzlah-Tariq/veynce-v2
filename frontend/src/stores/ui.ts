import { create } from "zustand";
import type { Status } from "../ui/status-tag";

type ReportView = {
  /** The count chip that filters the findings. */
  filter: Status | null;
  /** The finding ID or clause number to mark in the PDF. A new object scrolls to it again. */
  active: { id: string } | null;
  /** The PDF page in view, from 1. */
  page: number;
  /** Set to scroll to a page. */
  goTo: { page: number } | null;
  /** 1 fits the PDF page to the width. */
  zoom: number;
};

type Ui = {
  dark: boolean;
  /** The ID is new each time, so the same message is announced again. */
  toast: { id: number; text: string } | null;
  /** Under 1024 px the header hides on scrolling down. */
  headerHidden: boolean;
  /** Whether Start a new check? is open. */
  askingNewCheck: boolean;
  report: ReportView;
};

const freshReport: ReportView = {
  filter: null,
  active: null,
  page: 1,
  goTo: null,
  zoom: 1,
};

// index.html sets the class before the first paint, from the saved choice or the device.
export const useUi = create<Ui>(() => ({
  dark: document.documentElement.classList.contains("dark"),
  toast: null,
  headerHidden: false,
  askingNewCheck: false,
  report: freshReport,
}));

export const setReportView = (change: Partial<ReportView>) =>
  useUi.setState(({ report }) => ({ report: { ...report, ...change } }));

/** For another report: no filter, nothing marked, page 1, zoom 100%. */
export const resetReportView = () => setReportView(freshReport);

function savedTheme() {
  try {
    return localStorage.getItem("theme");
  } catch {
    return null; // storage is blocked
  }
}

export function toggleTheme() {
  const dark = !useUi.getState().dark;
  useUi.setState({ dark });
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // Storage is blocked, so the choice lasts until the tab closes.
  }
}

/** Follows the device until the renter picks a theme. Returns the clean-up. */
export function followDevice() {
  const device = matchMedia("(prefers-color-scheme: dark)");
  const update = () => {
    if (!savedTheme()) useUi.setState({ dark: device.matches });
  };
  device.addEventListener("change", update);
  return () => device.removeEventListener("change", update);
}

export function showToast(text: string) {
  useUi.setState({ toast: { id: Date.now(), text } });
}
