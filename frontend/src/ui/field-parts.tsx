import { Field } from "@base-ui/react/field";
import clsx from "clsx";
import type { ReactNode } from "react";

/** The 4 px line on the left of a group of fields that has an error. */
export const groupErrorClass = "border-status-critical border-l-4 pl-4";

export const labelClass = "font-semibold";
export const hintClass = "text-text-secondary";

export function inputClass(className: string) {
  return clsx(
    "h-12 rounded-lg border-2 border-border-input bg-surface px-4 text-[18px]/[24px] text-text tabular-nums",
    "placeholder:text-text-muted data-invalid:border-status-critical",
    "disabled:border-disabled-border disabled:bg-disabled-bg disabled:text-disabled-text",
    className,
  );
}

const errorClass = "font-semibold text-status-critical";

function ErrorText({ children }: { children: ReactNode }) {
  return (
    <>
      <span className="sr-only">Error: </span>
      {children}
    </>
  );
}

/** The error of one Base UI field, which links it to the control. */
export function FieldError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <Field.Error match className={errorClass}>
      <ErrorText>{children}</ErrorText>
    </Field.Error>
  );
}

/** The error of a whole group. The group points to it with aria-describedby. */
export function GroupError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className={errorClass}>
      <ErrorText>{children}</ErrorText>
    </p>
  );
}
