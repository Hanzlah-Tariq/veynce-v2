// Prints the example agreement as a PDF, then reads it back with the app's own reader:
// pnpm make:sample, then `uv run python -m app.report.make_sample` in backend/.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { components } from "../../api/schema";
import { readPages } from "./read-pdf.ts";

const samples = new URL("../../../../samples/", import.meta.url);
const pdfFile = new URL(
  "../../../public/samples/example-agreement.pdf",
  import.meta.url,
);
const { clauses } = JSON.parse(
  readFileSync(new URL("example-agreement.input.json", samples), "utf8"),
) as { clauses: components["schemas"]["Clause"][] };

// The title and headings of the agreement on the canvas.
const headings: Record<string, string> = {
  "1.1": `<h1>Assured Periodic Tenancy Agreement</h1>
    <p>This agreement is dated 12 December 2026 and is made between the Landlord and the Tenant named below.</p>`,
  "3.1": "<h2>3. Rent</h2>",
  "4.1": "<h2>4. Deposit</h2>",
  "5.1": "<h2>5. Use of the property</h2>",
};

const fontFace = (family: string, file: string) => {
  const url = import.meta.resolve(`@fontsource-variable/${file}`);
  const data = readFileSync(fileURLToPath(url)).toString("base64");
  return `@font-face { font-family: ${family}; font-weight: 200 900;
    src: url(data:font/woff2;base64,${data}) }`;
};

const pageNumbers = [...new Set(clauses.map(({ page }) => page))];
const html = `<!doctype html><html lang="en-GB"><title>Example agreement</title><style>
  ${fontFace("Serif", "source-serif-4/files/source-serif-4-latin-wght-normal.woff2")}
  ${fontFace("Sans", "inter/files/inter-latin-wght-normal.woff2")}
  @page { size: A4; margin: 0 }
  body { margin: 0; font: 18px/30px Serif }
  section { padding: 59px; break-after: page }
  h1, h2 { margin: 0 0 50px; font: 700 17px/24px Sans }
  p { margin: 0 0 50px } /* room for the label above each clause */
</style>${pageNumbers
  .map(
    (number) =>
      `<section>${clauses
        .filter(({ page }) => page === number)
        .map(({ ref, text }) => `${headings[ref] ?? ""}<p>${ref} ${text}</p>`)
        .join("")}</section>`,
  )
  .join("")}</html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const bytes = await page.pdf({ preferCSSPageSize: true });
await browser.close();

writeFileSync(pdfFile, bytes);
const pdf = await getDocument({ data: new Uint8Array(bytes) }).promise;
const pages = await readPages(pdf);
writeFileSync(
  new URL("example-agreement.pages.json", samples),
  `${JSON.stringify(pages, null, 2)}\n`,
);
