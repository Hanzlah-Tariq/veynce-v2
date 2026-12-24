import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import sample from "../../samples/example-agreement.json" with { type: "json" };

const widths = [1440, 768, 390];
const themes = ["light", "dark"] as const;
const screens = {
  Home: "/",
  "Report a problem": "/report-a-problem",
  "Page not found": "/nothing",
  "Shared parts": "/states.html",
};

test.beforeEach(async ({ page }) => {
  const headers = { "Access-Control-Allow-Origin": "*" };
  const today = new Date().toISOString().slice(0, 10);
  await page.route("**/api/status", (route) =>
    route.fulfill({ json: { last_checked: today, paused_rules: [] }, headers }),
  );
  await page.route("**/api/samples/*", (route) =>
    route.fulfill({ json: sample, headers }),
  );
});

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  if (path === "/") await page.getByText("Rules last checked").waitFor();
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)]),
  ).toEqual([]);
}

const sidewaysScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

/** Everything to tap that is smaller than 44 × 44 px, apart from links inside a sentence. */
const smallTargets = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("a, button, input, [role=radio]")]
      .filter((element) => {
        const inSentence = element.matches("p a");
        const unseen = element.closest("[aria-hidden=true], .sr-only");
        return element.checkVisibility() && !inSentence && !unseen;
      })
      .filter((element) => {
        const target = element.closest("label") ?? element;
        const { width, height } = target.getBoundingClientRect();
        const around = getComputedStyle(target, "::after");
        const isAround = around.position === "absolute";
        const extra = (size: string) =>
          isAround ? Number.parseFloat(size) : 0;
        return (
          Math.max(width, extra(around.width)) < 44 ||
          Math.max(height, extra(around.height)) < 44
        );
      })
      .map((element) => element.outerHTML.slice(0, 120)),
  );

for (const [name, path] of Object.entries(screens)) {
  for (const theme of themes) {
    for (const width of widths) {
      test(`${name}, ${theme}, ${width} px`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.setViewportSize({ width, height: 900 });
        const dark = path === "/states.html" && theme === "dark";
        await open(page, dark ? `${path}?dark` : path);
        await expectAccessible(page);
        expect(await sidewaysScroll(page)).toBe(0);
        if (path !== "/states.html")
          expect(await smallTargets(page)).toEqual([]);
      });
    }
  }

  test(`${name} fits 320 px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page, path);
    expect(await sidewaysScroll(page)).toBe(0);
  });
}

for (const theme of themes) {
  test(`phone menu, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.setViewportSize({ width: 390, height: 900 });
    await open(page, "/");
    const menu = page.getByRole("button", { name: "Menu" });
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    await expectAccessible(page);
    expect(await smallTargets(page)).toEqual([]);

    await page.getByRole("switch", { name: "Dark mode" }).click();
    const other = theme === "light" ? /dark/ : /^(?!.*dark)/;
    await expect(page.locator("html")).toHaveClass(other);

    await page.getByRole("link", { name: "Ask a question" }).click();
    await expect(page).toHaveURL("/ask");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  test(`confirmation dialog, ${theme}`, async ({ page }) => {
    await open(page, theme === "dark" ? "/states.html?dark" : "/states.html");
    const opener = page.getByRole("button", { name: "Open the dialog" });
    await opener.click();
    const dialog = page.getByRole("alertdialog", { name: "Stop the check?" });
    await expect(
      dialog.getByRole("button", { name: "Keep checking" }),
    ).toBeFocused();
    await expect(dialog).toHaveCSS("opacity", "1");
    await expect(dialog).toHaveCSS(
      "box-shadow",
      theme === "dark" ? "rgba(0, 0, 0, 0.5) 0px 4px 12px 0px" : /24, 48, 92/,
    );
    await expectAccessible(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

test("the theme follows the device until one is chosen", async ({ page }) => {
  const html = page.locator("html");
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page, "/");
  await expect(html).toHaveClass("dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).not.toHaveClass("dark");

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(html).toHaveClass("dark");
  await page.reload();
  await expect(html).toHaveClass("dark");
  await expect(
    page.getByRole("button", { name: "Switch to light mode" }),
  ).toBeVisible();
});

test("the header hides on scroll down on phones and comes back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, "/");
  const header = page.getByRole("banner");
  await page.mouse.move(200, 400);
  await page.mouse.wheel(0, 600);
  await expect(header).not.toBeInViewport();
  await page.mouse.wheel(0, -100);
  await expect(header).toBeInViewport({ ratio: 1 });
  await page.mouse.wheel(0, 600);
  await expect(header).not.toBeInViewport();
  await page.getByRole("button", { name: "Menu" }).focus();
  await expect(header).toBeInViewport({ ratio: 1 });
});

test("the header stays on desktop, and never sticks on short screens", async ({
  page,
}) => {
  await open(page, "/");
  const header = page.getByRole("banner");
  await page.mouse.move(600, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(600);
  await expect(header).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 800, height: 400 });
  await expect(header).not.toBeInViewport();
});

for (const width of [1440, 390]) {
  test(`focus is never behind the header, ${width} px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 500 + 1 });
    await open(page, "/");
    await page.getByRole("link", { name: "Citizens Advice" }).focus();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Shift+Tab");
      const covered = await page.evaluate(() => {
        const header = document.querySelector("header");
        const focused = document.activeElement;
        if (!header || !focused || header.contains(focused)) return false;
        const { bottom } = header.getBoundingClientRect();
        return focused.getBoundingClientRect().top < bottom;
      });
      expect(covered).toBe(false);
    }
  });
}

test("the skip link and a new screen both move focus to the content", async ({
  page,
}) => {
  await open(page, "/");
  const main = page.getByRole("main");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Enter");
  await expect(main).toBeFocused();

  await page.getByRole("link", { name: "Report a problem" }).click();
  await expect(page).toHaveTitle("Report a problem – Veynce");
  await expect(main).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("errors are linked to their fields", async ({ page }) => {
  await open(page, "/states.html");
  const group = page.getByRole("group", { name: "Tenancy start date" }).nth(1);
  await expect(group).toHaveAccessibleDescription(
    /For example, 1 7 2026.*Error: Enter the date the tenancy starts/,
  );
  await page
    .getByRole("alert")
    .getByRole("link", { name: "Enter the date the tenancy starts" })
    .click();
  await expect(group.getByRole("textbox", { name: "Day" })).toBeFocused();
  await expect(
    page.getByRole("textbox", { name: "Rent" }).nth(2),
  ).toHaveAccessibleDescription("Error: Enter the rent");
  await expect(
    page.getByRole("radiogroup", { name: "Is the home in England?" }).last(),
  ).toHaveAccessibleDescription("Error: Select an answer");
});

test("Copy copies the text and says so for 4 seconds", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.clock.install();
  await open(page, "/states.html");
  await page.getByRole("button", { name: "Copy question" }).click();
  const toast = page.getByRole("status");
  await expect(toast).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Example",
  );
  await page.clock.runFor(3900);
  await expect(toast).toHaveText("Copied");
  await page.clock.runFor(200);
  await expect(toast).toBeEmpty();
});

/** The example report, or one of the states in dev-states.ts. */
async function openReport(page: Page, screen = "", state?: string) {
  const search = state ? `state=${state}` : "example=true";
  await page.goto(`/report${screen}?${search}`);
  const title = state ? "Your report" : "Example report";
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  if (page.viewportSize()?.width === 1440 || screen === "/document")
    await page.locator("[data-page] canvas").first().waitFor();
}

const reports = {
  "example overview": [""],
  "example findings": ["/findings"],
  "example finding": ["/findings/r9-4.1"],
  "example next steps": ["/next-steps"],
  "example document": ["/document"],
  signed: ["", "critical-signed"],
  "signed next steps": ["/next-steps", "critical-signed"],
  warning: ["", "warning"],
  "one question": ["/next-steps", "warning"],
  fine: ["", "fine"],
  "no questions": ["/next-steps", "fine"],
  "some rules": ["", "some"],
  "no rules": ["", "none"],
  "no rules next steps": ["/next-steps", "none"],
  "no rules document": ["/document", "none"],
  "guidance changed": ["", "guidance"],
  "finding being re-checked": ["/findings/r9-4.1", "guidance"],
  "guidance changed, nothing to ask": ["/next-steps", "guidance-fine"],
  "rules out of date": ["", "stale"],
  "clauses that failed": ["/findings", "failures"],
} as const;

for (const [name, [screen, state]] of Object.entries(reports)) {
  test(`report: ${name}`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await openReport(page, screen, state);
      for (const theme of themes) {
        await page.emulateMedia({ colorScheme: theme });
        await expect(page.locator("html")).toHaveClass(
          theme === "dark" ? "dark" : "",
        );
        await expectAccessible(page);
      }
      expect(await sidewaysScroll(page)).toBe(0);
      // A highlight is as large as its words. The finding cards do the same, and are larger.
      const small = await smallTargets(page);
      expect(small.filter((html) => !html.includes("data-mark"))).toEqual([]);
    }
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await sidewaysScroll(page)).toBe(0);
  });
}

test("the answers are still here after a reload", async ({ page }) => {
  await openReport(page, "", "critical");
  await page.goto("/report");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your answers are still here",
  );
  await expectAccessible(page);
  await page.getByRole("link", { name: "Choose your PDF" }).click();
  await expect(page).toHaveURL("/check/upload");
});

test("/example keeps its screen after a reload, and Back leaves it", async ({
  page,
}) => {
  await open(page, "/");
  await page.goto("/example");
  await expect(page).toHaveURL("/report?example=true");
  await page.getByRole("link", { name: /Too much rent/ }).click();
  await expect(page).toHaveURL("/report/findings/r2a-3.2?example=true");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Too much rent before you move in" }),
  ).toBeVisible();
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL("/");
});

test("the example says when it can't load, and tries again", async ({
  page,
  context,
}) => {
  await open(page, "/");
  await context.setOffline(true);
  await page.getByRole("link", { name: "See an example report" }).click();
  await expect(page.getByText("We could not load the example")).toBeVisible();
  await expectAccessible(page);
  await context.setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByRole("heading", { name: /2 things in this agreement/ }),
  ).toBeVisible();
});

test("every highlight is around its words, at each size and zoom", async ({
  page,
}) => {
  test.slow();
  for (const [width, zooms] of [
    [1440, 2],
    [390, 0],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await openReport(page, "/document");
    for (let zoom = 0; zoom <= zooms; zoom++) {
      if (zoom) await page.getByRole("button", { name: "Zoom in" }).click();
      for (const { clause } of sample.report.findings) {
        const mark = page.locator(`[data-clause="${clause}"]`).first();
        await mark.scrollIntoViewIfNeeded();
        const canvas = page.locator("[data-page]", { has: mark });
        await canvas.locator("canvas").waitFor();
        await expect.poll(() => mark.evaluate(inkAround)).toEqual([]);
      }
    }
  }
});

/** What is wrong with the clause's lines: each must hold words, from edge to edge, and cut none. */
function inkAround(mark: Element) {
  const canvas = mark.closest("[data-page]")?.querySelector("canvas");
  if (!canvas) return ["not drawn"];
  const page = canvas.getBoundingClientRect();
  const scale = canvas.width / page.width;
  const context = canvas.getContext("2d");
  const ink = (x: number, y: number, width: number, height: number) => {
    const data = context?.getImageData(
      Math.round((x - page.left) * scale),
      Math.round((y - page.top) * scale),
      Math.max(1, Math.round(width * scale)),
      Math.max(1, Math.round(height * scale)),
    ).data;
    return data?.some((value, index) => index % 4 === 0 && value < 140);
  };
  const problems: string[] = [];
  for (const line of mark.querySelectorAll(":scope > span[class*=highlight]")) {
    const { left, top, width, height } = line.getBoundingClientRect();
    const letter = height;
    if (!ink(left, top, letter, height)) problems.push("starts too early");
    if (!ink(left + width - letter, top, letter, height))
      problems.push("ends too late");
    if (ink(left - letter, top, letter, height)) problems.push("starts late");
    if (ink(left + width, top, letter, height)) problems.push("ends early");
    if (ink(left, top, width, 1)) problems.push("cuts the top");
    if (ink(left, top + height - 1, width, 1)) problems.push("cuts the bottom");
  }
  return problems;
}

test("choosing a clause or a finding shows the other one", async ({ page }) => {
  await openReport(page);
  const pdf = page.getByRole("region", { name: "example-agreement.pdf" });
  const active = page.locator("[data-clause][data-active]");
  await expect(active).toHaveAttribute("data-clause", "4.1");

  await page.getByRole("link", { name: /Rent increase notice/ }).click();
  await expect(active).toHaveAttribute("data-clause", "3.5");
  await expect(active).toBeInViewport();
  await expect(pdf.locator("..")).toContainText("Page 2 of 4");

  await pdf
    .getByRole("button", { name: /Rent in advance.*clause 3\.2/ })
    .click();
  await expect(page).toHaveURL(/findings\/r2a-3\.2/);
  await expect(
    page.getByRole("heading", { name: "Too much rent before you move in" }),
  ).toBeVisible();
});

test("on a phone, the PDF and the finding lead to each other", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openReport(page, "/findings/r2a-3.2");
  await page.getByRole("link", { name: "Show in document" }).click();
  const clause = page.locator("[data-clause='3.2']");
  await expect(clause).toHaveAttribute("data-active");
  await expect(clause).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Page 2 of 4")).toBeVisible();

  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByText("Page 3 of 4")).toBeVisible();
  await page.locator("[data-mark='r9-4.1']").click();
  await expect(
    page.getByText("Deposit is over the limit").filter({ visible: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to finding" }).click();
  await expect(page).toHaveURL(/findings\/r9-4\.1/);
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page.getByText("2 of 4")).toBeVisible();
});

test("the chips filter the findings", async ({ page }) => {
  await openReport(page);
  const chip = (name: string) => page.getByRole("button", { name });
  await chip("1 Check this").click();
  await expect(page).toHaveURL("/report/findings?example=true");
  await expect(chip("1 Check this")).toHaveAttribute("aria-pressed", "true");
  const cards = page.getByRole("tabpanel").getByRole("link");
  await expect(cards).toHaveCount(1);
  await expect(page.getByText("Showing 1 result")).toBeAttached();

  await chip("13 Not checked").click();
  await expect(page.getByRole("listitem")).toContainText(["Clause 1.1"]);
  await page.getByRole("button", { name: /clause 5\.2/ }).click();
  const clause = page.locator("[data-clause='5.2']");
  await expect(clause).toHaveAttribute("data-active");
  await expect(
    page.getByRole("heading", { name: "We didn’t check these clauses" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Show all findings" }).click();
  await expect(cards).toHaveCount(4);

  // Leaving the findings clears the filter.
  await chip("1 Looks fine").click();
  await expect(cards).toHaveCount(1);
  await page.getByRole("tab", { name: "Next steps" }).click();
  await page.getByRole("tab", { name: "Findings (3)" }).click();
  await expect(cards).toHaveCount(4);
});

test("the report tabs work with the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openReport(page);
  const tab = (name: string) => page.getByRole("tab", { name });
  await tab("Overview").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab("Findings (3)")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/report/findings?example=true");
  await expect(tab("Findings (3)")).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(page).toHaveURL("/report/next-steps?example=true");
  await expect(tab("Next steps")).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL("/report/findings?example=true");
});

test("the PDF pane can be resized with the keyboard", async ({ page }) => {
  await openReport(page);
  const handle = page.getByRole("separator", { name: "Resize the PDF" });
  const before = await handle.boundingBox();
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(async () => (await handle.boundingBox())?.x)
    .toBeGreaterThan(before?.x ?? 0);
});

test("a new check asks before it clears the report", async ({ page }) => {
  await openReport(page, "", "critical");
  const start = page.getByRole("link", { name: "Check an agreement" });
  await start.click();
  const dialog = page.getByRole("alertdialog", { name: "Start a new check?" });
  await expectAccessible(page);
  await dialog.getByRole("button", { name: "Keep this report" }).click();
  await expect(dialog).toBeHidden();
  await expect(start).toBeFocused();
  await expect(page).toHaveURL(/\/report/);

  await start.click();
  await dialog.getByRole("button", { name: "Start a new check" }).click();
  await expect(page).toHaveURL("/start/1");
  await expect(page.getByRole("link", { name: "Your report" })).toHaveCount(0);
  await expect(dialog).toBeHidden();
  await page.goto("/report");
  await expect(page).toHaveURL("/start/1");
});

test("the questions can be copied and sent", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await openReport(page, "/next-steps");
  await page.getByRole("button", { name: "Copy all questions" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(
    /^1\. Clause 4\.1 asks.*\n2\. .*\n3\. .*\n\nFrom my Veynce/,
  );
  for (const [name, start] of [
    ["Send by email", "mailto:?subject=Questions%20about"],
    ["Send on WhatsApp", "https://wa.me/?text=1.%20Clause%204.1"],
  ] as const) {
    const href = await page.getByRole("link", { name }).getAttribute("href");
    expect(href?.startsWith(start)).toBe(true);
    expect(decodeURIComponent(href ?? "")).toContain(copied);
  }
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: /Add to calendar earliest date/ }).click(),
  ]);
  expect(file.suggestedFilename()).toBe("2028-02-01.ics");
});

test("the paper has the whole report, in light colours", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openReport(page, "/next-steps");
  await page.emulateMedia({ colorScheme: "dark", media: "print" });
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(page.getByRole("tablist")).toBeHidden();
  await expect(page.getByRole("article")).toHaveCount(4);
  for (const name of ["Findings", "Before you sign", "The 5 rules"])
    await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByText(/^Printed on \d+ \w+ \d{4}$/)).toBeVisible();
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator("h1:visible")).toHaveCSS(
    "color",
    "rgb(24, 48, 92)",
  );
});
