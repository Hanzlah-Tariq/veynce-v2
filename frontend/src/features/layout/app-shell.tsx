import { Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { followDevice, useUi } from "../../stores/ui";
import { NewCheckDialog } from "./new-check-dialog";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { ToastRegion } from "./toast-region";

export function AppShell() {
  const dark = useUi((state) => state.dark);
  const pathname = useLocation({ select: (location) => location.pathname });
  const main = useRef<HTMLElement>(null);
  const lastPathname = useRef(pathname);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(followDevice, []);

  // A new screen takes focus, so keyboards and screen readers start at its top.
  useEffect(() => {
    const last = lastPathname.current;
    if (last === pathname) return;
    lastPathname.current = pathname;
    // The report's own screens change inside the page, and the report moves the focus.
    if (last.startsWith("/report") && pathname.startsWith("/report")) return;
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col print:block">
      <a
        href="#main-content"
        className="absolute top-4 left-4 z-(--z-skip-link) -translate-y-[200%] rounded-lg bg-surface px-4 py-3 font-semibold text-brand underline underline-offset-3 focus:translate-none print:hidden"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main
        ref={main}
        id="main-content"
        tabIndex={-1}
        className="page-width flex-1 pt-12 pb-20 shadow-none outline-none max-lg:pt-8 max-lg:pb-12 max-sm:pt-6 max-sm:pb-10 print:max-w-none print:p-0"
      >
        <Outlet />
      </main>
      <SiteFooter variant={pathname === "/" ? "full" : "line"} />
      <ToastRegion />
      <NewCheckDialog />
    </div>
  );
}
