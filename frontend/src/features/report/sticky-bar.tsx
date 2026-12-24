import { type ReactNode, useLayoutEffect, useRef } from "react";

/** The bar at the bottom of the report under 1024 px. */
export function StickyBar({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);

  // Keeps what has focus above the bar.
  useLayoutEffect(() => {
    if (!bar.current) return;
    const page = document.documentElement.style;
    const observer = new ResizeObserver(([entry]) => {
      const element = entry?.target as HTMLElement;
      const sticks = getComputedStyle(element).position === "sticky";
      page.scrollPaddingBottom = sticks ? `${element.offsetHeight}px` : "";
    });
    observer.observe(bar.current);
    return () => {
      observer.disconnect();
      page.scrollPaddingBottom = "";
    };
  }, []);

  return (
    <div
      ref={bar}
      className="sticky bottom-0 z-(--z-sticky) -mx-8 mt-4 -mb-12 flex flex-col gap-3 border-border border-t bg-surface px-4 pt-3 pb-5 shadow-elevation-2 max-sm:-mx-4 max-sm:mt-2 max-sm:-mb-10 short:static"
    >
      {children}
    </div>
  );
}
