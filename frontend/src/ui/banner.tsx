import clsx from "clsx";
import { Info, TriangleAlert, WifiOff } from "lucide-react";
import { type ReactNode, useId } from "react";

type BannerProps = {
  tone: "info" | "warning" | "offline";
  title: string;
  text: string;
  /** A button or a link. */
  action?: ReactNode;
};

export function Banner({ tone, title, text, action }: BannerProps) {
  const headingId = useId();

  if (tone === "offline") {
    return (
      <div
        role="alert"
        aria-labelledby={headingId}
        className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6"
      >
        <div className="flex items-start gap-3">
          <WifiOff aria-hidden="true" className="flex-none text-brand" />
          <h2 id={headingId} className="h3">
            {title}
          </h2>
        </div>
        <p className="text-text-secondary">{text}</p>
        {action && <div className="flex flex-wrap gap-3">{action}</div>}
      </div>
    );
  }

  const Icon = tone === "info" ? Info : TriangleAlert;
  return (
    <div
      className={clsx(
        "flex gap-3 rounded-xl px-5 py-4 text-[15px]/[22px]",
        action ? "flex-wrap items-center" : "items-start",
        tone === "info"
          ? "bg-brand-tint"
          : "border border-status-warning-line bg-status-warning-bg",
      )}
    >
      <Icon
        aria-hidden="true"
        className={clsx(
          "mt-px flex-none",
          tone === "info" ? "text-brand" : "text-status-warning",
        )}
      />
      <p className="min-w-0 flex-[1_1_0]">
        <strong>{title}</strong> {text}
      </p>
      {action}
    </div>
  );
}
