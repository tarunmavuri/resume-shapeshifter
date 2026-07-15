import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";
import { TailoringRunSchema } from "@/lib/schemas";
import {
  generateTailoredResumePDF,
  generateComparisonPDF,
} from "@/lib/services/pdfGenerator";
import { saveExportedDocument } from "@/lib/db/queries";

// Force Node.js runtime — @react-pdf/renderer requires Node.js, not edge
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tailoringRun, format } = body as {
      tailoringRun: unknown;
      format: "tailored" | "comparison" | "both";
    };

    // Validate the TailoringRun from the client
    const parsed = TailoringRunSchema.safeParse(tailoringRun);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid tailoring run data",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const run = parsed.data;

    if (format === "tailored") {
      const pdfBuffer = await generateTailoredResumePDF(run);
      const candidateName = run.resumeProfile.contact.name.replace(/\s+/g, "_");

      // Persist export record to DB (4.4)
      try { saveExportedDocument(run.id, "tailored_resume", "in-memory"); }
      catch (e) { console.error("[/api/export] DB record failed:", e); }

      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${candidateName}_Tailored_Resume.pdf"`,
          "Content-Length": String(pdfBuffer.length),
        },
      });
    }

    if (format === "comparison") {
      const pdfBuffer = await generateComparisonPDF(run);
      const candidateName = run.resumeProfile.contact.name.replace(/\s+/g, "_");

      // Persist export record to DB (4.4)
      try { saveExportedDocument(run.id, "comparison", "in-memory"); }
      catch (e) { console.error("[/api/export] DB record failed:", e); }

      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${candidateName}_Comparison_Report.pdf"`,
          "Content-Length": String(pdfBuffer.length),
        },
      });
    }

    if (format === "both") {
      // Generate both in parallel
      const [resumeBuffer, comparisonBuffer] = await Promise.all([
        generateTailoredResumePDF(run),
        generateComparisonPDF(run),
      ]);

      // Zip them together
      const zip = new JSZip();
      const candidateName = run.resumeProfile.contact.name.replace(/\s+/g, "_");
      zip.file(`${candidateName}_Tailored_Resume.pdf`, resumeBuffer);
      zip.file(`${candidateName}_Comparison_Report.pdf`, comparisonBuffer);

      const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });

      // Persist both export records to DB (4.4)
      try {
        saveExportedDocument(run.id, "tailored_resume", "in-memory");
        saveExportedDocument(run.id, "comparison", "in-memory");
      } catch (e) { console.error("[/api/export] DB record failed:", e); }

      return new NextResponse(new Uint8Array(zipBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${candidateName}_Resume_Package.zip"`,
          "Content-Length": String(zipBuffer.length),
        },
      });
    }

    return NextResponse.json({ error: "Invalid format" }, { status: 400 });
  } catch (err) {
    console.error("[/api/export] Error generating PDF:", err);
    return NextResponse.json(
      { error: "PDF generation failed. Please try again." },
      { status: 500 }
    );
  }
}
