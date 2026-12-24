import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const widths = [1440, 768, 390];
const themes = ["light", "dark"] as const;
const screens = {
  Home: "/",
  "Report a problem": "/report-a-problem",
  "Page not found": "/nothing",
  "Shared parts": "/states.html",
};

test.beforeEach(async ({ page }) => {
  await page.route("**/api/status", (route) =>
    route.fulfill({
      json: { last_checked: "2026-12-23", paused_rules: [] },
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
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
