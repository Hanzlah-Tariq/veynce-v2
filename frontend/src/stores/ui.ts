import { create } from "zustand";

type Ui = {
  dark: boolean;
  /** The ID is new each time, so the same message is announced again. */
  toast: { id: number; text: string } | null;
};

// index.html sets the class before the first paint, from the saved choice or the device.
export const useUi = create<Ui>(() => ({
  dark: document.documentElement.classList.contains("dark"),
  toast: null,
}));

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
