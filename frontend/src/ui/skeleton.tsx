import clsx from "clsx";

const bars = {
  findings: ["h-5 w-[120px]", "h-4 w-[220px]", "h-4 w-[180px]"],
  "pdf-page": [
    "h-3.5 w-3/5",
    ...Array<string>(6).fill("h-2.5 w-full"),
    "h-2.5 w-[70%]",
  ],
};

/** Grey shapes in place of the findings list or a PDF page while it loads. */
export function Skeleton({ variant }: { variant: keyof typeof bars }) {
  const block = (
    <div className="flex flex-col gap-2">
      {bars[variant].map((size, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of shapes
          key={index}
          className={clsx(
            "max-w-full rounded-md",
            variant === "findings" ? "bg-bg-subtle" : "bg-paper-none-bg",
            size,
          )}
        />
      ))}
    </div>
  );

  if (variant === "pdf-page") {
    return (
      <div aria-hidden="true" className="rounded-sm bg-paper p-6 shadow-paper">
        {block}
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      {[1, 2, 3].map((card) => (
        <div
          key={card}
          className="rounded-xl border border-border bg-surface px-5 py-4"
        >
          {block}
        </div>
      ))}
    </div>
  );
}
