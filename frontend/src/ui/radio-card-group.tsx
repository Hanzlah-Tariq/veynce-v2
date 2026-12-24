import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import clsx from "clsx";
import {
  FieldError,
  groupErrorClass,
  hintClass,
  labelClass,
} from "./field-parts";

type RadioCardGroupProps = {
  name: string;
  legend: string;
  /** On the question pages the legend is also the page heading. */
  legendIsHeading?: boolean;
  hint?: string;
  options: { id: string; label: string; sub?: string }[];
  value: string | null;
  error?: string;
  onValueChange: (id: string) => void;
};

/** Each radio has the ID `name-optionId`, for the links in ErrorSummary. */
export function RadioCardGroup({
  name,
  legend,
  legendIsHeading = false,
  hint,
  options,
  value,
  error,
  onValueChange,
}: RadioCardGroupProps) {
  return (
    <Field.Root invalid={Boolean(error)} name={name}>
      <Fieldset.Root
        render={
          <RadioGroup
            value={value}
            onValueChange={(id) => id !== null && onValueChange(id)}
          />
        }
        className={clsx(
          "flex flex-col",
          legendIsHeading ? "gap-6" : "gap-2",
          error && groupErrorClass,
        )}
      >
        {legendIsHeading ? (
          <Fieldset.Legend render={<h1 className="h1">{legend}</h1>} />
        ) : (
          <Fieldset.Legend className={labelClass}>{legend}</Fieldset.Legend>
        )}
        {hint && (
          <Field.Description className={clsx(hintClass, "max-w-[600px]")}>
            {hint}
          </Field.Description>
        )}
        <FieldError>{error}</FieldError>
        <div className="flex flex-col gap-3">
          {options.map(({ id, label, sub }) => (
            <RadioCard
              key={id}
              id={`${name}-${id}`}
              value={id}
              label={label}
              sub={sub}
              selected={id === value}
            />
          ))}
        </div>
      </Fieldset.Root>
    </Field.Root>
  );
}

function RadioCard({
  id,
  value,
  label,
  sub,
  selected,
}: {
  id: string;
  value: string;
  label: string;
  sub?: string;
  selected: boolean;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Radio.Root renders the input
    <label
      className={clsx(
        "flex min-h-15 items-center gap-4 rounded-xl text-[18px]/[24px] transition-colors ease-out has-[:focus-visible]:focus-ring",
        selected
          ? "border-2 border-brand bg-brand-tint px-[19px] py-[15px] hover:border-brand-hover"
          : "border border-border-input bg-surface px-5 py-4 hover:border-text-secondary hover:bg-bg-subtle",
      )}
    >
      <Radio.Root
        id={id}
        value={value}
        className={clsx(
          "size-6 flex-none rounded-full bg-surface shadow-none outline-none",
          selected ? "border-7 border-brand" : "border-2 border-border-input",
        )}
      />
      <span>
        {label}
        {sub && <span className="small block text-text-secondary">{sub}</span>}
      </span>
    </label>
  );
}
