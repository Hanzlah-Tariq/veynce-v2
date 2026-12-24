import { Link } from "@tanstack/react-router";
import { TextLink } from "../../ui/text-link";
import { contactLink } from "./contact";

const linkClass = "inline-flex min-h-11 items-center underline";

/** Full on Home, one line everywhere else. */
export function SiteFooter({ variant }: { variant: "full" | "line" }) {
  return (
    <footer className="border-border border-t bg-surface py-4 print:hidden">
      <div className="page-width small flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-1 text-text-secondary max-sm:flex-col max-sm:text-center">
        {variant === "full" && (
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-4 max-sm:justify-center"
          >
            <a href={contactLink} className={linkClass}>
              Contact
            </a>
            <Link to="/report-a-problem" className={linkClass}>
              Report a problem
            </Link>
            <a
              href="https://github.com/Hanzlah-Tariq/veynce-v2"
              className={linkClass}
            >
              Code on GitHub
            </a>
          </nav>
        )}
        <p className="text-[13px]/[18px]">
          Information, not legal advice · Not a government service
          {variant === "full" && (
            <>
              {" · Free advice from "}
              <TextLink href="https://www.shelter.org.uk/">Shelter</TextLink>
              {" or "}
              <TextLink href="https://www.citizensadvice.org.uk/">
                Citizens Advice
              </TextLink>
            </>
          )}
        </p>
      </div>
    </footer>
  );
}
