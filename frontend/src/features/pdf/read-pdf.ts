import type { PageViewport, PDFDocumentProxy } from "pdfjs-dist";
import type { TextItem, TextStyle } from "pdfjs-dist/types/src/display/api";
import type { components } from "../../api/schema";

export type Box = components["schemas"]["Box"];
export type Page = Awaited<ReturnType<typeof readPages>>[number];

/** The text of every page, and where each piece of it is. */
export async function readPages(pdf: PDFDocumentProxy) {
  const pages = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    // pdf.js measures the CropBox, after the page's own rotation.
    const viewport = page.getViewport({ scale: 1 });
    const { items, styles } = await page.getTextContent();
    const boxes: Box[] = [];
    let text = "";
    let offset = 0;
    for (const item of items) {
      if (!("str" in item)) continue;
      const start = offset;
      text += item.str;
      offset += [...item.str].length; // whole characters, as Python counts them
      if (item.str.trim()) {
        const area = findArea(item, styles[item.fontName], viewport);
        boxes.push({ page: number, ...area, start, end: offset });
      }
      if (item.hasEOL) {
        text += "\n";
        offset += 1;
      }
    }
    const { width, height, rotation } = viewport;
    pages.push({ number, width, height, rotation, text, boxes });
  }
  return pages;
}

/** The text's place as fractions of the rotated page, from its top left. */
function findArea(
  { transform, width }: TextItem,
  style: TextStyle | undefined,
  viewport: PageViewport,
) {
  const [a, b, c, d, e, f] = transform as number[] as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const along = width / Math.hypot(a, b);
  const top = style?.ascent || 0.8;
  const bottom = style?.descent || top - 1;
  const corners = [
    [0, top],
    [0, bottom],
    [along, top],
    [along, bottom],
  ].map(([x = 0, y = 0]) =>
    viewport.convertToViewportPoint(a * x + c * y + e, b * x + d * y + f),
  );
  const [left, right] = range(corners.map(([x]) => x / viewport.width));
  const [upper, lower] = range(corners.map(([, y]) => y / viewport.height));
  return {
    x: round(left),
    y: round(upper),
    width: round(right - left),
    height: round(lower - upper),
  };
}

const range = (values: number[]) =>
  [Math.min(...values), Math.max(...values)] as const;
const round = (value: number) => Number(value.toFixed(5));

type Area = Pick<Box, "x" | "y" | "width" | "height">;

/** The one conversion from page fractions to PDF.js viewport pixels, at any zoom or rotation. */
export function toViewport(
  { x, y, width, height }: Area,
  viewport: { width: number; height: number },
) {
  return {
    left: x * viewport.width,
    top: y * viewport.height,
    width: width * viewport.width,
    height: height * viewport.height,
  };
}
