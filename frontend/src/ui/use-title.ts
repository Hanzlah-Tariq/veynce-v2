import { useEffect } from "react";

/** The name of the screen in the browser tab. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} – Veynce`;
  }, [title]);
}
