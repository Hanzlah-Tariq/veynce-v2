import { Link } from "@tanstack/react-router";
import { buttonClass } from "../../ui/button";
import { count } from "../../ui/format";
import { useReport } from "./use-report";

export function NextStepsTeaser() {
  const { questions, key_dates } = useReport().summary;
  const dates = count(key_dates.length, "key date");
  const line = questions.length
    ? `${count(questions.length, "question")} to ask your landlord${key_dates.length ? `, ${dates}` : ""} and where to get help.`
    : key_dates.length
      ? `${dates} and where to get help.`
      : "Where to get free advice on the clauses we didn’t check.";
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl bg-brand-tint px-6 py-5">
      <p className="font-semibold">Your next steps are ready</p>
      <p className="small">{line}</p>
      <Link
        to="/report/next-steps"
        resetScroll={false}
        className={buttonClass("primary", "md")}
      >
        See next steps
      </Link>
    </div>
  );
}
