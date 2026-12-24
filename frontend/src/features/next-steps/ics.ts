/** A calendar file with one all-day event, as a link the browser can download. */
export function calendarLink(isoDate: string, title: string, details: string) {
  const day = isoDate.replaceAll("-", "");
  const now = `${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Veynce//Tenancy checker//EN",
    "BEGIN:VEVENT",
    `UID:${day}-${title.replace(/\W+/g, "-").toLowerCase()}@veynce`,
    `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${day}`,
    `SUMMARY:${escaped(title)}`,
    `DESCRIPTION:${escaped(details)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const file = lines.map(folded).join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(file)}`;
}

const escaped = (text: string) => text.replace(/[\\;,]/g, "\\$&");

/** Lines can hold 75 bytes; the rest goes on lines that start with a space. */
const folded = (line: string) => (line.match(/.{1,24}/gu) ?? []).join("\r\n ");
