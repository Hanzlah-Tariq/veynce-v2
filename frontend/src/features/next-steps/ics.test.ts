import { expect, test } from "vitest";
import { calendarLink } from "./ics";

test("makes an all-day event that calendars can read", () => {
  const link = calendarLink(
    "2028-02-01",
    "Earliest date your rent can go up",
    "Your landlord’s Form 4A is due 2 months before, by 1 December 2027; the rent is £1,200.",
  );
  const [type, body = ""] = link.split(/,(.*)/s);
  expect(type).toBe("data:text/calendar;charset=utf-8");
  const lines = decodeURIComponent(body).split("\r\n");
  for (const line of lines)
    expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);

  const event = lines.join("\r\n").replaceAll("\r\n ", "");
  expect(event).toMatch(/^BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:/);
  expect(event).toMatch(/\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/);
  expect(event).toContain("\r\nDTSTART;VALUE=DATE:20280201\r\n");
  expect(event).toContain("\r\nSUMMARY:Earliest date your rent can go up\r\n");
  expect(event).toContain(
    "due 2 months before\\, by 1 December 2027\\; the rent is £1\\,200.\r\n",
  );
  expect(event).toMatch(/END:VEVENT\r\nEND:VCALENDAR\r\n$/);
});
