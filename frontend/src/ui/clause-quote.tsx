type ClauseQuoteProps = { text: string; clauseRef?: string; page?: number };

/** Words from the renter's own agreement. */
export function ClauseQuote({ text, clauseRef, page }: ClauseQuoteProps) {
  const place = [
    clauseRef && `Clause ${clauseRef}`,
    page && `${clauseRef ? "page" : "Page"} ${page}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <figure className="flex flex-col gap-4">
      <blockquote className="quote rounded-lg bg-bg-subtle px-5 py-4">
        {text}
      </blockquote>
      {place && <figcaption className="caption">{place}</figcaption>}
    </figure>
  );
}
