import { renderToBuffer } from "@react-pdf/renderer";
import type { DocumentProps } from "@react-pdf/renderer";
import React from "react";
import { ResumePDFTemplate } from "@/lib/pdf/ResumePDFTemplate";
import { ComparisonPDFTemplate } from "@/lib/pdf/ComparisonPDFTemplate";
import type { TailoringRun } from "@/lib/schemas";

/**
 * Generates a clean ATS-friendly tailored resume PDF.
 * Must be called server-side (Node.js only).
 */
export async function generateTailoredResumePDF(run: TailoringRun): Promise<Buffer> {
  const element = React.createElement(
    ResumePDFTemplate,
    { run }
  ) as React.ReactElement<DocumentProps>;
  const buffer = await renderToBuffer(element);
  return Buffer.from(buffer);
}

/**
 * Generates the side-by-side comparison PDF with bullet diffs, gap analysis,
 * and JD requirements summary.
 * Must be called server-side (Node.js only).
 */
export async function generateComparisonPDF(run: TailoringRun): Promise<Buffer> {
  const element = React.createElement(
    ComparisonPDFTemplate,
    { run }
  ) as React.ReactElement<DocumentProps>;
  const buffer = await renderToBuffer(element);
  return Buffer.from(buffer);
}

