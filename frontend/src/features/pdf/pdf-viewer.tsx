import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { setReportView, useUi } from "../../stores/ui";
import { Skeleton } from "../../ui/skeleton";
import { HighlightLayer, type Mark } from "./highlight-layer";
import type { PdfFile } from "./open-pdf";
import { PdfToolbar } from "./pdf-toolbar";
import type { Page } from "./read-pdf";

type PdfViewerProps = {
  /** pane scrolls inside itself (desktop), full scrolls with the screen. */
  variant: "pane" | "full";
  /** Nothing while it loads. */
  file?: PdfFile;
  marks: Mark[];
  activeId?: string;
  onSelect: (id: string) => void;
};

/** Every page of the PDF with its marked clauses. It scrolls to the active one. */
export function PdfViewer({
  variant,
  file,
  marks,
  activeId,
  onSelect,
}: PdfViewerProps) {
  const active = useUi((state) => state.report.active);
  const goTo = useUi((state) => state.report.goTo);
  const zoom = useUi((state) => state.report.zoom);
  const scroller = useRef<HTMLDivElement>(null);
  const width = useContentWidth(scroller);
  const isPane = variant === "pane";
  const ready = file !== undefined && width > 0;

  // biome-ignore lint/correctness/useExhaustiveDependencies: `active` is new each time, so the same clause can be shown again
  useEffect(() => {
    if (!ready || !scroller.current || !activeId) return;
    const clause = scroller.current
      .querySelector(`[data-mark="${activeId}"], [data-clause="${activeId}"]`)
      ?.closest("[data-clause]");
    if (clause) scrollTo(scroller.current, clause, isPane, "center");
  }, [ready, active, activeId, isPane]);

  useEffect(() => {
    if (!ready || !scroller.current || !goTo) return;
    const page = scroller.current.querySelector(`[data-page="${goTo.page}"]`);
    if (page) scrollTo(scroller.current, page, isPane, "start");
    setReportView({ goTo: null });
  }, [ready, goTo, isPane]);

  // The page on the middle line is the page in view.
  useEffect(() => {
    if (!ready || !scroller.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const shown = entries.find((entry) => entry.isIntersecting)?.target;
        if (shown instanceof HTMLElement)
          setReportView({ page: Number(shown.dataset.page) });
      },
      {
        root: isPane ? scroller.current : null,
        rootMargin: "-50% 0px -50% 0px",
      },
    );
    for (const page of scroller.current.querySelectorAll("[data-page]"))
      observer.observe(page);
    return () => observer.disconnect();
  }, [ready, isPane]);

  // Zooming keeps the middle of the view where it was.
  const lastZoom = useRef(zoom);
  useLayoutEffect(() => {
    const change = zoom / lastZoom.current;
    lastZoom.current = zoom;
    const element = scroller.current;
    if (change === 1 || !element) return;
    const middle = (start: number, size: number) =>
      (start + size / 2) * change - size / 2;
    element.scrollLeft = middle(element.scrollLeft, element.clientWidth);
    if (isPane)
      element.scrollTop = middle(element.scrollTop, element.clientHeight);
    else {
      const above = -element.getBoundingClientRect().top;
      window.scrollBy(0, middle(above, window.innerHeight) - above);
    }
  }, [zoom, isPane]);

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-bg-subtle">
      {isPane && (
        <div className="small flex flex-none items-center justify-between gap-3 border-border border-b bg-surface px-3 py-2 text-text-secondary">
          <span className="truncate">{file?.name}</span>
          {file && <PdfToolbar variant="top" pageCount={file.pages.length} />}
        </div>
      )}
      {/* biome-ignore lint/a11y/useSemanticElements: a named area that the keyboard can scroll */}
      <div
        ref={scroller}
        role="region"
        aria-label={file?.name ?? "PDF"}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: so the keyboard can scroll it
        tabIndex={0}
        className="relative overflow-auto p-5 max-sm:p-3"
      >
        {ready ? (
          <div className="flex w-max min-w-full flex-col gap-5">
            {file.pages.map((page) => {
              const pageWidth = Math.round(width * zoom);
              const height = Math.round((pageWidth * page.height) / page.width);
              return (
                <PdfPage
                  key={page.number}
                  pdf={file.pdf}
                  page={page}
                  width={pageWidth}
                  height={height}
                  scroller={isPane ? scroller : null}
                >
                  <HighlightLayer
                    marks={marks}
                    page={page.number}
                    width={pageWidth}
                    height={height}
                    activeId={activeId}
                    onSelect={onSelect}
                  />
                </PdfPage>
              );
            })}
          </div>
        ) : (
          <Skeleton variant="pdf-page" />
        )}
      </div>
    </div>
  );
}

type PdfPageProps = {
  pdf: PdfFile["pdf"];
  page: Page;
  width: number;
  height: number;
  /** What the page scrolls in. Nothing means the screen. */
  scroller: RefObject<HTMLElement | null> | null;
  children?: ReactNode;
};

/** One page. It is only drawn while it is near the view, so long PDFs don't fill the memory. */
function PdfPage({
  pdf,
  page,
  width,
  height,
  scroller,
  children,
}: PdfPageProps) {
  const paper = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!paper.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry?.isIntersecting ?? false),
      { root: scroller?.current ?? null, rootMargin: "100% 0px" },
    );
    observer.observe(paper.current);
    return () => observer.disconnect();
  }, [scroller]);

  useEffect(() => {
    if (!near) {
      paper.current?.replaceChildren();
      return;
    }
    let stop = () => {};
    let stopped = false;
    async function draw() {
      const proxy = await pdf.getPage(page.number);
      if (stopped) return;
      // Phones can't draw more than about 16 million pixels at once.
      const density = Math.min(
        window.devicePixelRatio,
        Math.sqrt(16e6 / (width * height)),
      );
      const viewport = proxy.getViewport({
        scale: (width / page.width) * density,
      });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const task = proxy.render({ canvas, viewport });
      stop = () => task.cancel();
      await task.promise;
      paper.current?.replaceChildren(canvas);
    }
    draw().catch((error) => {
      if (!stopped) throw error;
    });
    return () => {
      stopped = true;
      stop();
    };
  }, [near, pdf, page, width, height]);

  return (
    <section
      data-page={page.number}
      aria-label={`Page ${page.number}`}
      className="relative rounded-sm bg-paper text-paper-text shadow-paper"
      style={{ width, height }}
    >
      <div
        ref={paper}
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden rounded-sm *:size-full"
      />
      {/* The page is a picture, so screen readers get its text. */}
      <p className="sr-only">{page.text}</p>
      {children}
    </section>
  );
}

function useContentWidth(element: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!element.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry?.contentRect.width ?? 0)),
    );
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [element]);
  return width;
}

function scrollTo(
  scroller: HTMLElement,
  target: Element,
  isPane: boolean,
  block: "center" | "start",
) {
  if (!isPane) {
    target.scrollIntoView({ block, inline: "nearest" });
    return;
  }
  // scrollIntoView would also move the screen behind the pane.
  const from = scroller.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const space =
    block === "center" ? (scroller.clientHeight - to.height) / 2 : 20;
  scroller.scrollBy(to.left - from.left - 20, to.top - from.top - space);
}
