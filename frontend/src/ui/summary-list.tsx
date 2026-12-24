import type { LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { TextLink } from "./text-link";

type SummaryRow = {
  label: string;
  value: ReactNode;
  /** Where Change goes. Without it the row has no Change link. */
  change?: { to: LinkProps["to"] } & Pick<LinkProps, "params">;
};

export function SummaryList({
  title,
  rows,
}: {
  title: string;
  rows: SummaryRow[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="h3">{title}</h2>
      <dl className="border-border border-t">
        {rows.map(({ label, value, change }) => (
          <div
            key={label}
            className="grid grid-cols-[220px_1fr_auto] items-start gap-4 border-border border-b py-4 max-sm:grid-cols-[1fr_auto] max-sm:gap-y-1"
          >
            <dt className="font-semibold">{label}</dt>
            <dd className="tabular-nums max-sm:col-start-1 max-sm:row-start-2">
              {value}
            </dd>
            {change && (
              <dd className="max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-1 max-sm:self-center">
                <TextLink {...change} className="hit-44">
                  Change
                  <span className="sr-only"> {label.toLowerCase()}</span>
                </TextLink>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </section>
  );
}
