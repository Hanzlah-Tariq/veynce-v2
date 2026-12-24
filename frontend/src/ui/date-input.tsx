import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import clsx from "clsx";
import {
  GroupError,
  groupErrorClass,
  hintClass,
  inputClass,
  labelClass,
} from "./field-parts";

const parts = [
  ["day", "Day", "w-16"],
  ["month", "Month", "w-16"],
  ["year", "Year", "w-24"],
] as const;

type DatePart = (typeof parts)[number][0];
export type DateValue = Record<DatePart, string>;

type DateInputProps = {
  id: string;
  legend: string;
  hint?: string;
  value: DateValue;
  error?: string;
  /** The fields that are wrong. Without it, an error marks all three. */
  errorFields?: DatePart[];
  disabled?: boolean;
  onChange: (value: DateValue) => void;
};

/** The fields have the IDs `id-day`, `id-month` and `id-year`, for the links in ErrorSummary. */
export function DateInput({
  id,
  legend,
  hint,
  value,
  error,
  errorFields = ["day", "month", "year"],
  disabled,
  onChange,
}: DateInputProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <Fieldset.Root
      disabled={disabled}
      aria-describedby={clsx(hint && hintId, error && errorId) || undefined}
      className={clsx("flex flex-col gap-2", error && groupErrorClass)}
    >
      <Fieldset.Legend className={labelClass}>{legend}</Fieldset.Legend>
      {hint && (
        <p id={hintId} className={hintClass}>
          {hint}
        </p>
      )}
      {error && <GroupError id={errorId}>{error}</GroupError>}
      <div className="flex gap-4">
        {parts.map(([part, label, width]) => (
          <Field.Root
            key={part}
            invalid={Boolean(error) && errorFields.includes(part)}
            className="flex flex-col gap-1"
          >
            <Field.Label className="small">{label}</Field.Label>
            <Field.Control
              id={`${id}-${part}`}
              inputMode="numeric"
              value={value[part]}
              onValueChange={(text) => onChange({ ...value, [part]: text })}
              className={inputClass(width)}
            />
          </Field.Root>
        ))}
      </div>
    </Fieldset.Root>
  );
}
