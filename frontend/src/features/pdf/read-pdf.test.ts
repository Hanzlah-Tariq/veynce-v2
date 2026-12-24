// @vitest-environment node
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { expect, test } from "vitest";
import { readPages, toViewport } from "./read-pdf";

/** A PDF with one page: 400 × 600 cut out of a larger one, and "Deposit" 50 from its left and 100 from its top. */
function makePdf(rotate: number) {
  const stream = "BT /F1 20 Tf 100 600 Td (Deposit) Tj ET";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 500 800] /CropBox [50 100 450 700] /Rotate ${rotate} /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  const start = file.length;
  file += `xref\n0 6\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
  return getDocument({ data: new TextEncoder().encode(file), verbosity: 0 })
    .promise;
}

// Where the first letter starts, and which way the word runs, once the page is turned clockwise.
test.each([
  { rotate: 0, size: [400, 600], start: [50, 100], runs: [1, 0] },
  { rotate: 90, size: [600, 400], start: [500, 50], runs: [0, 1] },
  { rotate: 180, size: [400, 600], start: [350, 500], runs: [-1, 0] },
  { rotate: 270, size: [600, 400], start: [100, 350], runs: [0, -1] },
] as const)("finds the text on a page turned by $rotate°", async (page) => {
  const [read] = await readPages(await makePdf(page.rotate));
  const [width, height] = page.size;
  expect(read).toMatchObject({ number: 1, width, height, text: "Deposit" });
  expect(read?.rotation).toBe(page.rotate);
  const box = read?.boxes[0];
  if (!box) throw new Error("no box");
  expect(box).toMatchObject({ page: 1, start: 0, end: 7 });

  for (const zoom of [0.5, 1, 3]) {
    const area = toViewport(box, {
      width: width * zoom,
      height: height * zoom,
    });
    const word = 67.8 * zoom; // "Deposit" in Helvetica at 20 points
    const across = page.runs[0] !== 0;
    const [x, y] = [page.start[0] * zoom, page.start[1] * zoom];
    const length = across ? area.width : area.height;
    expect(Math.abs(length - word)).toBeLessThan(2 * zoom);
    expect(across ? area.height : area.width).toBeLessThan(26 * zoom);
    // The word starts at one end of its box, and its line is inside the box.
    const end = across ? "width" : "height";
    const from = (across ? area.left : area.top) - (across ? x : y);
    const forward = page.runs[0] + page.runs[1] > 0;
    expect(forward ? from : from + area[end]).toBeCloseTo(0, 0);
    const [line, near] = across ? [y, area.top] : [x, area.left];
    expect(line).toBeGreaterThan(near);
    expect(line).toBeLessThan(near + (across ? area.height : area.width));
  }
});
