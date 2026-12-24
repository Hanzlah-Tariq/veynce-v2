import { StatusTag } from "../../ui/status-tag";
import { TextLink } from "../../ui/text-link";

/** One finding from the example report, drawn as it looks in the app. */
export function ExampleFinding() {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-bg-subtle shadow-elevation-2">
      <figcaption className="small flex items-center justify-between gap-3 border-border border-b bg-surface px-3 py-2 text-text-secondary">
        <span>
          <b className="font-semibold text-text">Example</b> ·
          example-agreement.pdf
        </span>
        <span className="tabular-nums">Page 3 of 9</span>
      </figcaption>

      <div className="m-5 rounded-sm bg-paper px-8 pt-6 pb-4 font-serif text-[15px]/[25px] text-paper-text shadow-paper max-sm:m-3">
        <p className="mb-3 font-bold font-sans text-[14px]/[20px]">
          4. Deposit
        </p>
        <p>
          <span className="-mx-1 rounded-[3px] box-decoration-clone bg-highlight-critical px-1 py-0.5 shadow-[inset_0_-2px_0_var(--color-highlight-critical-line)] outline-2 outline-paper-active outline-offset-3">
            4.1 The Tenant shall pay a deposit of £1,500 (one thousand five
            hundred pounds) on or before the signing of this Agreement.
          </span>
        </p>
        <p className="mt-4 mb-3 text-paper-muted">
          4.2 The Landlord will protect the deposit with an authorised tenancy
          deposit scheme and give the Tenant the prescribed information within
          30 days of receiving it.
        </p>
      </div>

      <div className="flex flex-col gap-2 border-border border-t bg-surface px-6 py-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusTag status="crit" />
          <span className="caption">Clause 4.1</span>
        </div>
        <p className="h3">Deposit is over the limit</p>
        <p className="text-text-secondary tabular-nums">
          Rent is £1,200 a month, so the limit is £1,384.61 (5 weeks' rent).
          This deposit is £115.39 over.
        </p>
      </div>

      <div className="flex flex-col items-start gap-2 border-border border-t bg-surface px-6 py-5">
        <p className="caption">The law, on deposits over 5 weeks' rent</p>
        <blockquote className="font-serif text-[17px]/[28px]">
          “…the amount of the excess is a prohibited payment.”
        </blockquote>
        <TextLink
          href="https://www.legislation.gov.uk/ukpga/2019/4/schedule/1"
          className="small hit-44"
        >
          Tenant Fees Act 2019, Schedule 1
        </TextLink>
      </div>
    </figure>
  );
}
