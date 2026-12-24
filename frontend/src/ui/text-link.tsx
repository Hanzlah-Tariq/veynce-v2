import { Link, type LinkProps } from "@tanstack/react-router";
import clsx from "clsx";
import { ArrowRight, ChevronLeft } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

const plain =
  "text-brand underline decoration-1 underline-offset-3 hover:decoration-3";
const underlined = `font-medium ${plain}`;

const looks = {
  inline: underlined,
  arrow: `inline-flex min-h-11 items-center gap-2 ${underlined}`,
  back: "inline-flex min-h-11 items-center gap-2 text-text underline underline-offset-3",
};

type TextLinkProps = {
  variant?: keyof typeof looks;
  className?: string;
  /** The report is only in memory, so its links to other sites must not replace it. */
  newTab?: boolean;
  children: ReactNode;
} & (
  | ({ to: LinkProps["to"] } & Pick<LinkProps, "params" | "search">)
  | ({ href: string } & Pick<ComponentProps<"a">, "onClick" | "download">)
);

/** `to` is a screen of this app, `href` is anything else. */
export function TextLink({
  variant = "inline",
  className,
  newTab = false,
  children,
  ...target
}: TextLinkProps) {
  const props = {
    className: clsx(looks[variant], className),
    children: (
      <>
        {variant === "back" && (
          <ChevronLeft aria-hidden="true" size={16} strokeWidth={2.5} />
        )}
        {children}
        {newTab && <span className="sr-only"> (opens in a new tab)</span>}
        {variant === "arrow" && (
          <ArrowRight aria-hidden="true" size={18} strokeWidth={2.25} />
        )}
      </>
    ),
  };
  return "href" in target ? (
    <a {...target} {...props} target={newTab ? "_blank" : undefined} />
  ) : (
    <Link {...target} {...props} />
  );
}

/** A button that looks like a link. */
export function LinkButton({
  className,
  onClick,
  children,
}: {
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx("hit-44", plain, className)}
    >
      {children}
    </button>
  );
}
