import clsx from "clsx";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "tertiary" | "destructive";
type Size = "lg" | "md";

const looks: Record<Variant, string> = {
  primary:
    "border-transparent bg-brand text-on-brand not-disabled:hover:bg-brand-hover",
  secondary:
    "border-brand bg-surface text-brand not-disabled:hover:bg-brand-tint",
  tertiary: "border-transparent text-brand underline underline-offset-3",
  destructive: "border-transparent bg-status-critical text-on-critical",
};

/** The look of a button, also for links that are drawn as buttons. */
export function buttonClass(variant: Variant = "primary", size: Size = "lg") {
  return clsx(
    "inline-flex items-center justify-center gap-2 rounded-lg border-2 text-center text-[16px]/[24px] font-semibold transition-colors ease-out",
    "not-disabled:active:translate-y-px",
    "disabled:cursor-not-allowed disabled:border-disabled-border disabled:bg-disabled-bg disabled:text-disabled-text",
    size === "lg" ? "min-h-12" : "min-h-11",
    variant === "tertiary" ? "px-2" : size === "lg" ? "px-6" : "px-4",
    looks[variant],
  );
}

/** The look of a button with only an icon. */
export const iconButtonClass =
  "inline-flex h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-surface transition-colors ease-out hover:bg-bg-subtle";

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function Button({
  variant,
  size,
  loading = false,
  type = "button",
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(buttonClass(variant, size), className)}
      // While loading it stays focusable, but a click does nothing.
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 flex-none animate-spin rounded-full border-3 border-current border-r-transparent"
        />
      )}
      {children}
    </button>
  );
}
