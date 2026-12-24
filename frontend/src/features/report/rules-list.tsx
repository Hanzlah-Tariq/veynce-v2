import { statuses } from "../../ui/status-tag";
import { statusOf, useReport } from "./use-report";

/** What each of the 5 rules gave. */
export function RulesList() {
  const { rules } = useReport().summary;
  return (
    <section
      aria-labelledby="rules"
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface px-5 py-4 print:break-inside-avoid"
    >
      <h2 id="rules" className="h3">
        The 5 rules
      </h2>
      <p className="small text-text-secondary">
        We checked all 5 rules.{outcome()}
      </p>
      <ul>
        {rules.map(({ id, name, label, reason }) => (
          <li
            key={id}
            className="small flex flex-wrap items-center justify-between gap-2 border-border border-t py-2"
          >
            <span className="font-semibold">{name}</span>
            <span>
              {label
                ? `Checked · ${statuses[statusOf[label]].label}`
                : `Doesn’t apply · ${reason}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );

  function outcome() {
    const missed = rules.filter(({ label }) => !label).length;
    const paused = rules.filter(({ rechecking }) => rechecking).length;
    if (missed === rules.length) return " None applied to your agreement.";
    if (paused) return ` We are re-checking ${paused} of them.`;
    if (missed) return ` ${missed} didn’t apply to your agreement.`;
    if (rules.every(({ label }) => label === "green"))
      return " All 5 look fine.";
    return "";
  }
}
