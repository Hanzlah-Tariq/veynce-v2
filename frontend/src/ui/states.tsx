// Every shared part in every state, to compare with the canvas's States page.
// Development only: open /states.html, add ?dark for dark mode. The build leaves it out.
import {
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { createRoot } from "react-dom/client";
import { ToastRegion } from "../features/layout/toast-region";
import "../theme/index.css";
import css from "../theme/index.css?inline";
import { Banner } from "./banner";
import { Button } from "./button";
import { CalculationTable } from "./calculation-table";
import { Checkbox } from "./checkbox";
import { ClauseQuote } from "./clause-quote";
import { ConfirmDialog } from "./confirm-dialog";
import { CopyButton } from "./copy-button";
import { CountChip } from "./count-chip";
import { DateInput } from "./date-input";
import { ErrorSummary } from "./error-summary";
import { HelpLinks } from "./help-links";
import { PrivacyNote } from "./privacy-note";
import { RadioCardGroup } from "./radio-card-group";
import { Skeleton } from "./skeleton";
import { SourceBlock } from "./source-block";
import { type Status, StatusTag } from "./status-tag";
import { StepProgress } from "./step-progress";
import { SummaryList } from "./summary-list";
import { TextInput } from "./text-input";
import { TextLink } from "./text-link";

// The app's own hover, focus and pressed styles, also set by a class, so they can stay on.
const style = document.createElement("style");
style.textContent = css
  // Not the escaped colon inside a class name, such as .hover\\:underline.
  .replace(/(?<!\\):hover/g, ".on-hover")
  .replace(/(?<!\\):focus-visible/g, ".on-focus")
  .replace(/(?<!\\):active/g, ".on-active");
document.head.append(style);
document.documentElement.classList.toggle(
  "dark",
  new URLSearchParams(location.search).has("dark"),
);

const nothing = () => {};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <h2 className="h3">{title}</h2>
      <div className="flex flex-wrap items-start gap-6">{children}</div>
    </section>
  );
}

/** `force` turns on states of the first `target` inside it. */
function Cell({
  label,
  force = "",
  target = "button, a, input, label",
  className = "",
  children,
}: {
  label: string;
  force?: string;
  target?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex min-w-0 max-w-full flex-col gap-2 ${className}`}>
      <span className="font-semibold text-[13px]/[18px] text-text-secondary">
        {label}
      </span>
      <div
        ref={(cell) => {
          if (force)
            cell?.querySelector(target)?.classList.add(...force.split(" "));
        }}
      >
        {children}
      </div>
    </div>
  );
}

const buttonStates = [
  ["Rest", ""],
  ["Hover", "on-hover"],
  ["Pressed", "on-hover on-active"],
  ["Focus", "on-focus"],
] as const;

const buttons = [
  ["primary", "Read my agreement"],
  ["secondary", "Try again"],
  ["tertiary", "Edit facts"],
  ["destructive", "Stop check"],
] as const;

function RadioSample({ value, error }: { value?: string; error?: string }) {
  const [name] = useState(() => `radio-${Math.random().toString(36).slice(2)}`);
  return (
    <RadioCardGroup
      name={name}
      legend="Is the home in England?"
      options={[
        { id: "yes", label: "Yes" },
        { id: "no", label: "No" },
      ]}
      value={value ?? null}
      error={error}
      onValueChange={nothing}
    />
  );
}

function InputSample(props: {
  id: string;
  value?: string;
  error?: string;
  disabled?: boolean;
}) {
  return (
    <TextInput
      label="Rent"
      prefix="£"
      inputMode="decimal"
      value=""
      onChange={nothing}
      {...props}
    />
  );
}

const start = {
  legend: "Tenancy start date",
  hint: "For example, 1 7 2026",
  value: { day: "", month: "", year: "" },
  onChange: nothing,
};

const help = [
  {
    name: "Shelter",
    description: "Free housing advice online and by phone.",
    href: "https://www.shelter.org.uk/",
  },
  {
    name: "Citizens Advice",
    description: "Help with deposits, fees and your rights.",
    href: "https://www.citizensadvice.org.uk/",
  },
];

function States() {
  const [dialog, setDialog] = useState(false);
  return (
    <main className="flex flex-col gap-10 p-10 max-sm:p-4">
      <h1 className="h2">States</h1>

      <Section title="Buttons">
        {buttons.map(([variant, text]) => (
          <div key={variant} className="flex w-full flex-wrap gap-6">
            {buttonStates.map(([label, force]) => (
              <Cell key={label} label={label} force={force}>
                <Button variant={variant} size="md">
                  {text}
                </Button>
              </Cell>
            ))}
            <Cell label="Loading">
              <Button variant={variant} size="md" loading>
                {text}
              </Button>
            </Cell>
            <Cell label="Disabled">
              <Button variant={variant} size="md" disabled>
                {text}
              </Button>
            </Cell>
            <Cell label="Large">
              <Button variant={variant}>{text}</Button>
            </Cell>
          </div>
        ))}
      </Section>

      <Section title="Radio card">
        <Cell label="Rest" className="w-[220px]">
          <RadioSample />
        </Cell>
        <Cell
          label="Hover"
          force="on-hover"
          target="label"
          className="w-[220px]"
        >
          <RadioSample />
        </Cell>
        <Cell label="Selected" className="w-[220px]">
          <RadioSample value="yes" />
        </Cell>
        <Cell
          label="Selected and hovered"
          force="on-hover"
          target="label"
          className="w-[220px]"
        >
          <RadioSample value="yes" />
        </Cell>
        <Cell
          label="Focus"
          force="on-focus"
          target="[role=radio]"
          className="w-[220px]"
        >
          <RadioSample />
        </Cell>
        <Cell label="Error" className="w-[300px]">
          <RadioSample error="Select an answer" />
        </Cell>
      </Section>

      <Section title="Checkbox">
        <Cell label="Rest">
          <Checkbox
            label="I'm not sure of this date"
            checked={false}
            onCheckedChange={nothing}
          />
        </Cell>
        <Cell label="Checked">
          <Checkbox
            label="I'm not sure of this date"
            checked
            onCheckedChange={nothing}
          />
        </Cell>
        <Cell label="Focus" force="on-focus" target="input">
          <Checkbox
            label="I'm not sure of this date"
            checked={false}
            onCheckedChange={nothing}
          />
        </Cell>
      </Section>

      <Section title="Filter chip">
        {(["crit", "warn", "ok", "none"] satisfies Status[]).map((status) => (
          <Cell key={status} label="Rest">
            <CountChip
              status={status}
              count={2}
              pressed={false}
              onPressedChange={nothing}
            />
          </Cell>
        ))}
        <Cell label="Selected">
          <CountChip
            status="crit"
            count={2}
            pressed
            onPressedChange={nothing}
          />
        </Cell>
        <Cell label="Focus" force="on-focus">
          <CountChip
            status="crit"
            count={2}
            pressed={false}
            onPressedChange={nothing}
          />
        </Cell>
      </Section>

      <Section title="Link">
        <Cell label="Rest">
          <TextLink href="#rest">Show in document</TextLink>
        </Cell>
        <Cell label="Hover" force="on-hover">
          <TextLink href="#hover">Show in document</TextLink>
        </Cell>
        <Cell label="Focus" force="on-focus">
          <TextLink href="#focus">Show in document</TextLink>
        </Cell>
        <Cell label="With arrow">
          <TextLink variant="arrow" href="#arrow">
            See an example report
          </TextLink>
        </Cell>
        <Cell label="Back">
          <TextLink variant="back" href="#back">
            Back
          </TextLink>
        </Cell>
      </Section>

      <Section title="Input">
        <Cell label="Rest" className="w-[200px]">
          <InputSample id="rent-1" value="1,200.00" />
        </Cell>
        <Cell
          label="Focus"
          force="on-focus"
          target="input"
          className="w-[200px]"
        >
          <InputSample id="rent-2" value="1,200.00" />
        </Cell>
        <Cell label="Error" className="w-[200px]">
          <InputSample id="rent-3" error="Enter the rent" />
        </Cell>
        <Cell label="Disabled" className="w-[200px]">
          <InputSample id="rent-4" disabled />
        </Cell>
        <Cell label="Date">
          <DateInput id="start-1" {...start} />
        </Cell>
        <Cell label="Date group error">
          <DateInput
            id="start-2"
            {...start}
            error="Enter the date the tenancy starts"
          />
        </Cell>
        <Cell label="Error in one field">
          <DateInput
            id="start-3"
            {...start}
            value={{ day: "31", month: "2", year: "2027" }}
            error="Enter a real date"
            errorFields={["day"]}
          />
        </Cell>
        <Cell label="Date disabled">
          <DateInput id="start-4" {...start} disabled />
        </Cell>
      </Section>

      <Section title="Error summary and step">
        <Cell label="Shown and focused" className="w-[400px]">
          <ErrorSummary
            errors={[
              {
                text: "Enter the date the tenancy starts",
                targetId: "start-2-day",
              },
            ]}
          />
        </Cell>
        <Cell label="Step">
          <StepProgress step={1} total={4} label="Quick questions" />
        </Cell>
      </Section>

      <Section title="Status tag">
        {(["crit", "warn", "ok", "none"] satisfies Status[]).map((status) => (
          <StatusTag key={status} status={status} />
        ))}
      </Section>

      <Section title="Banners">
        <Cell label="Info" className="w-[640px]">
          <Banner
            tone="info"
            title="This is an example report."
            text="It uses a sample agreement, not a real tenancy."
            action={
              <Button variant="secondary" size="md" className="max-sm:w-full">
                Check your own agreement
              </Button>
            }
          />
        </Cell>
        <Cell label="Warning" className="w-[640px]">
          <Banner
            tone="warning"
            title="Rules last checked 9 days ago."
            text="The law may have changed since. Check GOV.UK before relying on this report."
          />
        </Cell>
        <Cell label="Offline" className="w-[640px]">
          <Banner
            tone="offline"
            title="You are offline"
            text="Keep this page open. When you are back online, press Try again."
            action={
              <Button variant="secondary" size="md" className="max-sm:w-full">
                Try again
              </Button>
            }
          />
        </Cell>
      </Section>

      <Section title="Report parts">
        <Cell label="Clause quote" className="w-[480px]">
          <ClauseQuote
            text="3.1 The rent is £1,200 per calendar month, payable on the 1st of each month."
            clauseRef="3.1"
            page={2}
          />
        </Cell>
        <Cell label="Official source" className="w-[480px]">
          <SourceBlock
            level="Law"
            quote="…the amount of the excess is a prohibited payment."
            title="Tenant Fees Act 2019, Schedule 1"
            url="https://www.legislation.gov.uk/ukpga/2019/4/schedule/1"
            host="legislation.gov.uk"
            checkedOn="23 December 2026"
          />
        </Cell>
        <Cell label="Over the limit" className="w-[480px]">
          <CalculationTable
            rows={[
              { label: "Limit (5 weeks' rent)", value: "£1,384.61" },
              { label: "Deposit", value: "£1,500.00" },
            ]}
            total={{
              label: "Over the limit",
              value: "£115.39",
              result: "over",
            }}
          />
        </Cell>
        <Cell label="Under the limit" className="w-[480px]">
          <CalculationTable
            rows={[
              { label: "Limit (5 weeks' rent)", value: "£1,384.61" },
              { label: "Deposit", value: "£1,200.00" },
            ]}
            total={{
              label: "Under the limit",
              value: "£184.61",
              result: "under",
            }}
          />
        </Cell>
        <Cell label="Summary list" className="w-[640px]">
          <SummaryList
            title="Your agreement"
            rows={[
              {
                label: "Signing date",
                value:
                  "Not signed yet. We check the rules as if you sign today.",
              },
              {
                label: "Rent",
                value: "£1,200.00 every month",
                change: { to: "/check/facts/$step", params: { step: "2" } },
              },
            ]}
          />
        </Cell>
        <Cell label="Copy">
          <CopyButton text="Example" label="Copy question" />
        </Cell>
      </Section>

      <Section title="Help links">
        <Cell label="Cards" className="w-[640px]">
          <HelpLinks layout="cards" items={help} />
        </Cell>
        <Cell label="Grid" className="w-[640px]">
          <HelpLinks layout="grid" items={help} />
        </Cell>
        <Cell label="List">
          <HelpLinks layout="list" items={help} />
        </Cell>
      </Section>

      <Section title="Loading skeletons">
        <Cell label="Findings list" className="w-[300px]">
          <Skeleton variant="findings" />
        </Cell>
        <Cell label="PDF page" className="w-[300px]">
          <Skeleton variant="pdf-page" />
        </Cell>
      </Section>

      <Section title="Privacy note and dialog">
        <Cell label="Short">
          <PrivacyNote variant="short" />
        </Cell>
        <Cell label="Long" className="w-[640px]">
          <PrivacyNote variant="long" />
        </Cell>
        <Cell label="Confirmation dialog">
          <Button variant="secondary" onClick={() => setDialog(true)}>
            Open the dialog
          </Button>
          <ConfirmDialog
            open={dialog}
            title="Stop the check?"
            description="The results so far will be lost. You keep your answers and your PDF."
            confirmLabel="Stop check"
            cancelLabel="Keep checking"
            onConfirm={nothing}
            onOpenChange={setDialog}
          />
        </Cell>
      </Section>
      <ToastRegion />
    </main>
  );
}

// TextLink needs a router around it.
const router = createRouter({
  routeTree: createRootRoute({ component: States, notFoundComponent: States }),
});
const root = document.getElementById("root");
if (root) createRoot(root).render(<RouterProvider router={router as never} />);
