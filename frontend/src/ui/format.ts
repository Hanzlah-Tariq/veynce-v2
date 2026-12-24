const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** 2026-12-23 as 23 December 2026. */
export const longDate = (isoDate: string) =>
  dateFormat.format(new Date(isoDate));

/** 1 clause, 2 clauses. */
export const count = (n: number, thing: string) =>
  `${n} ${thing}${n === 1 ? "" : "s"}`;
