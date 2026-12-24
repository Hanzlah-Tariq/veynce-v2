import { Field } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { FieldError, hintClass, inputClass, labelClass } from "./field-parts";

type TextInputProps = {
  id: string;
  label: string;
  hint?: string;
  /** Shown in a box before the text, for example £. */
  prefix?: string;
  inputMode?: ComponentProps<"input">["inputMode"];
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export function TextInput({
  id,
  label,
  hint,
  prefix,
  inputMode,
  value,
  error,
  disabled,
  onChange,
}: TextInputProps) {
  const input = (
    <Field.Control
      id={id}
      inputMode={inputMode}
      value={value}
      onValueChange={onChange}
      className={inputClass(prefix ? "w-full rounded-l-none" : "w-full")}
    />
  );
  return (
    <Field.Root
      invalid={Boolean(error)}
      disabled={disabled}
      className="flex flex-col gap-2"
    >
      <Field.Label className={labelClass}>{label}</Field.Label>
      {hint && (
        <Field.Description className={hintClass}>{hint}</Field.Description>
      )}
      <FieldError>{error}</FieldError>
      {prefix ? (
        <div className="flex max-w-60">
          <span className="flex items-center rounded-l-lg border-2 border-border-input border-r-0 bg-bg-subtle px-4 font-semibold">
            {prefix}
          </span>
          {input}
        </div>
      ) : (
        input
      )}
    </Field.Root>
  );
}
