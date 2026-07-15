import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * POST /api/extract-text
 * Accepts a FormData upload with field "file" (PDF, DOCX, or TXT).
 * Returns { text: string, warning?: string }
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${MAX_BYTES / 1024 / 1024} MB.` },
        { status: 400 }
      );
    }

    const mimeType = file.type;
    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";
    let warning: string | undefined;

    // ─── PDF ──────────────────────────────────────────────────────────────────
    if (mimeType === "application/pdf" || file.name.endsWith(".pdf")) {
      const { PDFParse } = await import("pdf-parse") as unknown as {
        PDFParse: new (opts: { data: Buffer; verbosity?: number }) => {
          load(): Promise<{ numPages: number }>;
          getText(page: number): Promise<string>;
          destroy(): void;
        };
      };
      try {
        const parser = new PDFParse({ data: buffer, verbosity: 0 });
        const doc = await parser.load();
        const pages: string[] = [];
        for (let i = 1; i <= doc.numPages; i++) {
          pages.push(await parser.getText(i));
        }
        text = pages.join("\n");
        parser.destroy();

        // Detect garbled text (common in scanned PDFs)
        const nonAscii = (text.match(/[^\x00-\x7F]/g) || []).length;
        const wordCount = text.split(/\s+/).filter(Boolean).length;
        if (wordCount > 10 && nonAscii / text.length > 0.2) {
          warning =
            "⚠ This PDF may be scanned/image-based. Text extraction may be incomplete — please review.";
        }
      } catch {
        return NextResponse.json(
          { error: "Could not read this PDF. It may be encrypted or image-based. Try copy-pasting instead." },
          { status: 422 }
        );
      }
    }

    // ─── DOCX ─────────────────────────────────────────────────────────────────
    else if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name.endsWith(".docx")
    ) {
      const mammoth = await import("mammoth");
      try {
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
        if (result.messages.length > 0) {
          warning = "Some formatting may not have been preserved.";
        }
      } catch {
        return NextResponse.json(
          { error: "Could not read this DOCX file. Please try copy-pasting instead." },
          { status: 422 }
        );
      }
    }

    // ─── Plain Text ───────────────────────────────────────────────────────────
    else if (mimeType === "text/plain" || file.name.endsWith(".txt")) {
      text = buffer.toString("utf-8");
    }

    else {
      return NextResponse.json(
        { error: `Unsupported file type: ${mimeType}. Please upload a PDF, DOCX, or TXT file.` },
        { status: 400 }
      );
    }

    // Clean up whitespace
    text = text
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (text.length < 50) {
      return NextResponse.json(
        { error: "Could not extract readable text from this file. Try copy-pasting instead." },
        { status: 422 }
      );
    }

    return NextResponse.json({ text, ...(warning ? { warning } : {}) });
  } catch (err) {
    console.error("[/api/extract-text] Error:", err);
    return NextResponse.json({ error: "File processing failed." }, { status: 500 });
  }
}
