import { TextLink } from "./text-link";

type SourceBlockProps = {
  /** For example Law or Government guidance. */
  level: string;
  quote: string;
  title: string;
  url: string;
  host: string;
  /** Nothing until the date is known. */
  checkedOn?: string;
};

/** Words from the law or official guidance, with the link to check them. */
export function SourceBlock({
  level,
  quote,
  title,
  url,
  host,
  checkedOn,
}: SourceBlockProps) {
  return (
    <section className="flex flex-col items-start gap-2 rounded-lg border border-border bg-surface px-5 py-4">
      <h3 className="h3">Official source</h3>
      <span className="inline-flex min-h-6 items-center rounded-sm border border-border px-2 text-[13px]/[18px] font-semibold text-text-secondary">
        {level}
      </span>
      <blockquote className="font-serif text-[16px]/[26px]">
        “{quote}”
      </blockquote>
      <TextLink href={url} className="small hit-44" newTab>
        {title}
      </TextLink>
      <p className="caption">
        {host}
        {checkedOn && ` · checked on ${checkedOn}`}
      </p>
    </section>
  );
}
