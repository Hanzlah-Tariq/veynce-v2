import {
  GlobalWorkerOptions,
  getDocument,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";
import worker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import { type Page, readPages } from "./read-pdf";

export type PdfFile = { name: string; pdf: PDFDocumentProxy; pages: Page[] };

// The legacy build also runs on older phones. This version of pdf.js has no eval to turn off.
GlobalWorkerOptions.workerSrc = worker;

/** Opens a PDF and reads its pages, all in the browser. */
export async function openPdf(
  name: string,
  source: { url: string } | { data: ArrayBuffer },
): Promise<PdfFile> {
  const pdf = await getDocument(source).promise;
  return { name, pdf, pages: await readPages(pdf) };
}
