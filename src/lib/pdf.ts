export class PdfExtractionError extends Error {}

/** Extracts plain text from a PDF — what an ATS parser would actually see. */
export async function extractPdfText(file: File): Promise<string> {
  // Loaded on demand: most sessions never touch the upload path, and pdfjs is
  // large enough that it should not tax the initial bundle for everyone else.
  const [pdfjsLib, workerUrl] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url').then((m) => m.default),
  ])
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

  const buffer = await file.arrayBuffer()

  let pdf: Awaited<ReturnType<typeof pdfjsLib.getDocument>['promise']>
  try {
    pdf = await pdfjsLib.getDocument({ data: buffer }).promise
  } catch {
    throw new PdfExtractionError('Could not read this file as a PDF.')
  }

  const pages: string[] = []
  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const text = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
    pages.push(text)
  }

  const text = pages.join('\n\n').replace(/[ \t]+/g, ' ').trim()
  if (!text) {
    throw new PdfExtractionError(
      'No extractable text found — this PDF may be a scanned image.',
    )
  }
  return text
}
