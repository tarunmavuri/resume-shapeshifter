"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { v4 as uuidv4 } from "uuid";
import type { TailoringRun } from "@/lib/schemas";

type ExportFormat = "tailored" | "comparison" | "both";

interface PDFExportButtonProps {
  /** Override for custom export logic (e.g. in tests). If omitted, calls /api/export. */
  onExport?: (format: ExportFormat) => Promise<void>;
}

export default function PDFExportButton({ onExport }: PDFExportButtonProps) {
  const [loading, setLoading] = useState<ExportFormat | null>(null);
  const [error, setError] = useState<string | null>(null);

  const store = useAppStore();

  const handleExport = async (format: ExportFormat) => {
    setLoading(format);
    setError(null);

    try {
      if (onExport) {
        await onExport(format);
        return;
      }

      // Build TailoringRun from Zustand store
      const {
        resumeProfile,
        jdProfile,
        beforeScore,
        tailoredResume,
        afterScore,
        gapReport,
      } = store;

      if (
        !resumeProfile ||
        !jdProfile ||
        !beforeScore ||
        !tailoredResume ||
        !afterScore ||
        !gapReport
      ) {
        setError("Missing run data. Please complete the tailoring flow first.");
        return;
      }

      const tailoringRun: TailoringRun = {
        id: uuidv4(),
        createdAt: new Date().toISOString(),
        resumeProfile,
        jdProfile,
        beforeScore,
        tailoredResume,
        afterScore,
        gapReport,
        warningsAcknowledged: store.warningsAcknowledged,
      };

      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tailoringRun, format }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          (errorData as { error?: string }).error ?? `Server error ${res.status}`
        );
      }

      // Determine file extension and MIME type
      const isBoth = format === "both";
      const mimeType = isBoth ? "application/zip" : "application/pdf";
      const ext = isBoth ? "zip" : "pdf";
      const candidateName = resumeProfile.contact.name.replace(/\s+/g, "_");
      const suffix =
        format === "tailored"
          ? "Tailored_Resume"
          : format === "comparison"
          ? "Comparison_Report"
          : "Resume_Package";

      // Trigger browser download
      const blob = await res.blob();
      const url = URL.createObjectURL(new Blob([blob], { type: mimeType }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${candidateName}_${suffix}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Export failed. Please try again.";
      setError(message);
      console.error("[PDFExportButton] Export error:", err);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <ExportBtn
          format="tailored"
          label="Download Tailored Resume"
          icon="↓"
          description="Clean ATS-friendly PDF ready to submit"
          variant="primary"
          loading={loading}
          onClick={handleExport}
        />
        <ExportBtn
          format="comparison"
          label="Download Comparison Report"
          icon="↓"
          description="Before / after diff with gap analysis"
          variant="secondary"
          loading={loading}
          onClick={handleExport}
        />
        <ExportBtn
          format="both"
          label="Download Both (ZIP)"
          icon="↓"
          description="Both PDFs in a single archive"
          variant="secondary"
          loading={loading}
          onClick={handleExport}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="text-sm text-black bg-white border border-black px-4 py-3 shadow-[3px_3px_0_#111] font-semibold"
        >
          ⚠ {error}
        </p>
      )}
    </div>
  );
}

// ─── Internal button component ────────────────────────────────────────────────

function ExportBtn({
  format,
  label,
  icon,
  description,
  variant,
  loading,
  onClick,
}: {
  format: ExportFormat;
  label: string;
  icon: string;
  description: string;
  variant: "primary" | "secondary";
  loading: ExportFormat | null;
  onClick: (f: ExportFormat) => void;
}) {
  const isLoading = loading === format;
  const isDisabled = loading !== null;

  return (
    <button
      id={`export-btn-${format}`}
      onClick={() => onClick(format)}
      disabled={isDisabled}
      aria-label={`Export ${label}`}
      className={`
        flex items-center gap-3 px-5 py-3 text-sm font-semibold
        transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed
        border text-left
        ${
          variant === "primary"
            ? "bg-black text-white border-black hover:bg-white hover:text-black"
            : "bg-white text-black border-black hover:bg-black hover:text-white"
        }
      `}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin flex-shrink-0" />
      ) : (
        <span className="flex-shrink-0 text-base">{icon}</span>
      )}
      <span className="flex flex-col">
        <span>{isLoading ? "Generating…" : label}</span>
        {!isLoading && (
          <span className="text-xs font-normal opacity-60">{description}</span>
        )}
      </span>
    </button>
  );
}
