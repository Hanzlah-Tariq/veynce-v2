import { useEffect, useRef } from "react";

type ErrorSummaryProps = { errors: { text: string; targetId: string }[] };

/** Takes focus when it appears. Give it a new `key` on each failed Continue, so it takes focus again. */
export function ErrorSummary({ errors }: ErrorSummaryProps) {
  const box = useRef<HTMLDivElement>(null);
  const shown = errors.length > 0;

  useEffect(() => {
    if (shown) box.current?.focus();
  }, [shown]);

  if (!shown) return null;
  return (
    <div
      ref={box}
      role="alert"
      tabIndex={-1}
      className="flex flex-col gap-2 rounded-xl border-3 border-status-critical px-5 py-4"
    >
      <h2 className="h3">There is a problem</h2>
      <ul className="flex flex-col gap-2">
        {errors.map(({ text, targetId }) => (
          <li key={targetId}>
            <a
              href={`#${targetId}`}
              className="font-medium text-status-critical underline decoration-1 underline-offset-3 hover:decoration-3"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(targetId)?.focus();
              }}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
