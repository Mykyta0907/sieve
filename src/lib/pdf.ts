import type { ResumeLayout } from "../api/types";


export class PdfExtractionError extends Error {
}

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_PAGES = 40;
const MAX_CHARS = 500_000;

const MAX_REPORTED_PAGES = 100;

const RIGHT_START_SHARE = 0.2;
const MAX_CROSSING_SHARE = 0.1;

export interface PdfExtraction {
  text: string;
  layout: ResumeLayout;
}

interface Line {
  x: number;
  width: number;
}


function toLine(item: unknown): Line | null {
  if (typeof item !== "object" || item === null) return null;

  const { width, transform } = item as Partial<Record<"width" | "transform", unknown>>;
  if (typeof width !== "number" || !Array.isArray(transform)) return null;

  const x: unknown = transform[4];
  return typeof x === "number" ? { x, width } : null;
}

function isTwoColumn(lines: Line[], pageWidth: number): boolean {
  if (lines.length < 8) return false;

  const middle = pageWidth / 2;
  let rightStarting = 0;
  let crossing = 0;

  for (const line of lines){
    if (line.x > middle) {
      rightStarting += 1;
    }
    else if (line.x + line.width > middle) crossing += 1;
  }

  return (
      rightStarting / lines.length > RIGHT_START_SHARE &&
      crossing / lines.length < MAX_CROSSING_SHARE
  );
}

export async function extractPdf(file: File): Promise<PdfExtraction> {
  if (file.size > MAX_BYTES) {
    throw new PdfExtractionError(
        `This file is ${ Math.round(file.size / 1024 / 1024) } MB — the limit is ${
            MAX_BYTES / 1024 / 1024
        } MB.`,
    );
  }

  const [pdfjsLib, workerUrl] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url").then((m) => m.default),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

  const buffer = await file.arrayBuffer();

  let pdf: Awaited<ReturnType<typeof pdfjsLib.getDocument>["promise"]>;
  try {
    pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  }
  catch {
    throw new PdfExtractionError("Could not read this file as a PDF.");
  }

  const pages: string[] = [];
  const readPages = Math.min(pdf.numPages, MAX_PAGES);
  let twoColumnPages = 0;

  for (let i = 1; i <= readPages; i += 1){
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    const lines: Line[] = [];
    const parts: string[] = [];

    for (const item of content.items){
      const str = "str" in item ? item.str : "";
      parts.push(str);
      if (!str.trim()) continue;
      const line = toLine(item);
      if (line) lines.push(line);
    }

    pages.push(parts.join(" "));
    if (isTwoColumn(lines, page.getViewport({ scale: 1 }).width)) twoColumnPages += 1;
  }

  const text = pages
  .join("\n\n")
  .replace(/[ \t]+/g, " ")
  .trim()
  .slice(0, MAX_CHARS);

  if (!text) {
    throw new PdfExtractionError(
        "No extractable text found — this PDF may be a scanned image.",
    );
  }

  return {
    text,
    layout: {
      hasTextLayer: true,
      columns: twoColumnPages * 2 >= readPages ? 2 : 1,
      pageCount: Math.min(pdf.numPages, MAX_REPORTED_PAGES),
    },
  };
}
