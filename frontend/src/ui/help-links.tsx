import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import { TextLink } from "./text-link";

type HelpLinksProps = {
  items: { name: string; description?: string; href: string }[];
  /** Full-width cards, a grid of small cards, or plain links in a row. */
  layout: "cards" | "grid" | "list";
};

export function HelpLinks({ items, layout }: HelpLinksProps) {
  if (layout === "list") {
    return (
      <ul className="flex flex-wrap items-center gap-3">
        {items.map(({ name, href }) => (
          <li key={href}>
            <TextLink href={href} className="hit-44">
              {name}
            </TextLink>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul
      className={
        layout === "cards"
          ? "flex flex-col gap-3"
          : "grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3"
      }
    >
      {items.map(({ name, description, href }) => (
        <li key={href}>
          <a
            href={href}
            // The grid is on the report, which is only in memory.
            target={layout === "grid" ? "_blank" : undefined}
            className={clsx(
              "flex h-full justify-between gap-4 rounded-xl border border-border bg-surface",
              layout === "cards" ? "items-center px-6 py-5" : "px-5 py-4",
            )}
          >
            <span className="flex flex-col gap-1">
              <span className="font-semibold">
                {name}
                {layout === "grid" && (
                  <span className="sr-only"> (opens in a new tab)</span>
                )}
              </span>
              {description && (
                <span className="small text-text-secondary">{description}</span>
              )}
            </span>
            {layout === "cards" && (
              <ChevronRight
                aria-hidden="true"
                size={20}
                strokeWidth={2.5}
                className="flex-none text-brand"
              />
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
