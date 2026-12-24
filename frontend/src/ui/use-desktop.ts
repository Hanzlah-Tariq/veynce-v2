import { useSyncExternalStore } from "react";

const wide = "(min-width: 1024px)";
let last = false;

function subscribe(onChange: () => void) {
  const query = matchMedia(wide);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Paper is narrower than 1024 px. Printing must not swap the layout behind the print view.
function isDesktop() {
  if (!matchMedia("print").matches) last = matchMedia(wide).matches;
  return last;
}

/** Whether the screen has room for the report's two panes. */
export const useDesktop = () => useSyncExternalStore(subscribe, isDesktop);
