import { defineTool, toolOutput, toolOutputPart } from "eve/tools";
import PDFDocument from "pdfkit";
import { z } from "zod";
import { resolveImage, type ResolvedImage } from "../lib/resolve-image.js";

function slugifyFilename(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base.length > 0 ? `${base}.pdf` : "itinerary.pdf";
}

type PdfImage = ResolvedImage & { caption: string };

function renderContent(doc: InstanceType<typeof PDFDocument>, content: string): void {
  for (const line of content.split(/\r?\n/u)) {
    const trimmed = line.trimEnd();
    if (trimmed.length === 0) {
      doc.moveDown(0.4);
      continue;
    }

    if (trimmed.startsWith("## ")) {
      doc.moveDown(0.6).fontSize(14).text(trimmed.slice(3), { continued: false });
      doc.fontSize(11);
      continue;
    }

    if (trimmed.startsWith("# ")) {
      doc.moveDown(0.8).fontSize(18).text(trimmed.slice(2), { continued: false });
      doc.fontSize(11);
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      doc.text(`• ${trimmed.slice(2)}`, { indent: 12 });
      continue;
    }

    doc.text(trimmed);
  }
}

function renderImages(doc: InstanceType<typeof PDFDocument>, images: PdfImage[]): void {
  if (images.length === 0) return;

  doc.addPage();
  doc.fontSize(16).text("Photos", { align: "left" });
  doc.moveDown(0.8);
  doc.fontSize(11);

  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  for (const image of images) {
    if (doc.y > doc.page.height - doc.page.margins.bottom - 220) {
      doc.addPage();
    }

    doc.fontSize(12).fillColor("#111111").text(image.caption, { continued: false });
    doc.moveDown(0.3);

    try {
      doc.image(image.bytes, {
        fit: [pageWidth, 220],
        align: "center",
      });
    } catch {
      doc.fillColor("#666666").text(`(Could not embed image: ${image.caption})`);
      doc.fillColor("#111111");
    }

    doc.moveDown(0.8);
  }
}

async function buildPdfBuffer(
  title: string,
  content: string,
  images: PdfImage[],
): Promise<Buffer> {
  const doc = new PDFDocument({ margin: 50, size: "A4" });
  const chunks: Buffer[] = [];

  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  doc.fontSize(20).text(title, { align: "center" });
  doc.moveDown(1);
  doc.fontSize(11);
  renderContent(doc, content);
  renderImages(doc, images);
  doc.end();

  return finished;
}

const imageInputSchema = z.object({
  query: z.string().min(1).describe("Search query to find the photo, e.g. 'Manali old town'."),
  caption: z.string().min(1).describe("Caption printed under the photo in the PDF."),
});

export default defineTool({
  description: [
    "Create a downloadable PDF itinerary or travel document.",
    "Optionally embed destination photos — pass image queries (not guessed URLs);",
    "each photo is looked up via Wikimedia Commons and embedded in the PDF.",
  ].join(" "),
  inputSchema: z.object({
    title: z.string().min(1).describe("Document title shown at the top of the PDF."),
    content: z
      .string()
      .min(1)
      .describe("Body text — plain text or markdown-style headings and bullet lists."),
    fileName: z
      .string()
      .optional()
      .describe("Optional output filename, e.g. manali-itinerary.pdf"),
    images: z
      .array(imageInputSchema)
      .max(6)
      .optional()
      .describe("Optional photos to embed after the itinerary text."),
  }),
  label: {
    start: ({ title }) => `Create PDF: ${title}`,
    complete: (_input, output) => `PDF ready: ${output.fileName}`,
  },
  outputSchema: z.object({
    title: z.string(),
    path: z.string(),
    fileName: z.string(),
    pdfBase64: z.string(),
    sizeBytes: z.number(),
    embeddedImages: z.number(),
  }),
  async execute({ title, content, fileName, images }, ctx) {
    const resolvedImages: PdfImage[] = [];
    if (images) {
      for (const image of images) {
        const resolved = await resolveImage({
          query: image.query,
          signal: ctx.abortSignal,
        });
        resolvedImages.push({ ...resolved, caption: image.caption });
      }
    }

    const pdfBuffer = await buildPdfBuffer(title, content, resolvedImages);
    const resolvedName = fileName?.trim().endsWith(".pdf")
      ? fileName.trim()
      : slugifyFilename(fileName ?? title);
    const path = `exports/${resolvedName}`;

    const sandbox = await ctx.getSandbox();
    await sandbox.writeBinaryFile({ path, content: pdfBuffer });

    return {
      title,
      path: `/workspace/${path}`,
      fileName: resolvedName,
      pdfBase64: pdfBuffer.toString("base64"),
      sizeBytes: pdfBuffer.byteLength,
      embeddedImages: resolvedImages.length,
    };
  },
  toModelOutput(output) {
    const summary =
      output.embeddedImages > 0
        ? `Created PDF "${output.fileName}" with ${output.embeddedImages} photo(s) at ${output.path}.`
        : `Created PDF "${output.fileName}" at ${output.path}.`;

    return toolOutput.content([
      toolOutputPart.text(summary),
      toolOutputPart.file(output.pdfBase64, {
        mediaType: "application/pdf",
        filename: output.fileName,
      }),
    ]);
  },
});
