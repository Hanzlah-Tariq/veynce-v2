import { Collapsible } from "@base-ui/react/collapsible";
import { Link, useLocation } from "@tanstack/react-router";
import clsx from "clsx";
import { Menu } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCheck } from "../../stores/check";
import { useUi } from "../../stores/ui";
import { iconButtonClass } from "../../ui/button";
import { Logo } from "./logo";
import { askNewCheck } from "./new-check-dialog";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const hidden = useHiddenOnScroll(header);

  return (
    <header
      ref={header}
      className={clsx(
        "sticky top-0 z-(--z-header) border-border border-b bg-surface transition-transform duration-300 ease-out short:static print:hidden",
        hidden && "-translate-y-full",
      )}
    >
      <Collapsible.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <div className="page-width flex h-17 items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Main" className="flex items-center gap-2">
            <NavLinks
              className="flex gap-2 max-lg:hidden"
              linkClass="inline-flex min-h-11 items-center rounded-lg p-3 font-medium underline-offset-6 transition-colors ease-out hover:bg-bg-subtle aria-[current=page]:text-brand aria-[current=page]:underline aria-[current=page]:decoration-2"
            />
            <ThemeToggle variant="icon" />
            <Collapsible.Trigger
              className={clsx(
                iconButtonClass,
                "gap-2 px-3 font-semibold lg:hidden",
              )}
            >
              <Menu aria-hidden="true" size={20} />
              Menu
            </Collapsible.Trigger>
          </nav>
        </div>
        <Collapsible.Panel className="border-border border-t pt-2 pb-4 lg:hidden">
          <div className="page-width">
            <NavLinks
              linkClass="flex min-h-12 items-center border-border border-b font-medium aria-[current=page]:font-semibold aria-[current=page]:text-brand"
              onNavigate={() => setMenuOpen(false)}
            />
            <ThemeToggle variant="switch" />
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </header>
  );
}

function NavLinks({
  className,
  linkClass,
  onNavigate,
}: {
  className?: string;
  linkClass: string;
  onNavigate?: () => void;
}) {
  // The questions, Upload and Checking are all part of checking an agreement.
  const checking = useLocation({
    select: ({ pathname }) => /^\/(start|check)\//.test(pathname),
  });
  const hasReport = useCheck((state) => state.report !== null);
  const showReport = useLocation({
    // After a reload the report is gone, but its screen still has the link.
    select: ({ pathname, search }) =>
      !search.example &&
      (hasReport || pathname.startsWith("/report/") || pathname === "/report"),
  });
  return (
    <div className={className}>
      <Link
        to="/start/$step"
        params={{ step: "1" }}
        aria-current={checking ? "page" : undefined}
        onClick={(event) => {
          askNewCheck(event);
          if (!event.defaultPrevented) onNavigate?.();
        }}
        className={linkClass}
      >
        Check an agreement
      </Link>
      <Link to="/ask" onClick={onNavigate} className={linkClass}>
        Ask a question
      </Link>
      {showReport && (
        <Link to="/report" onClick={onNavigate} className={linkClass}>
          Your report
        </Link>
      )}
    </div>
  );
}

/** Below 1024 px the header hides on scroll down, and comes back on scroll up or when focus enters it. */
function useHiddenOnScroll(header: React.RefObject<HTMLElement | null>) {
  const hidden = useUi((state) => state.headerHidden);

  useEffect(() => {
    const setHidden = (headerHidden: boolean) =>
      useUi.setState({ headerHidden });
    const small = matchMedia("(max-width: 1023px) and (min-height: 501px)");
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 8) return;
      setHidden(small.matches && y > lastY && y > 80);
      lastY = y;
    };
    const onFocus = (event: FocusEvent) => {
      if (header.current?.contains(event.target as Node)) setHidden(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocus);
    };
  }, [header]);

  return hidden;
}
