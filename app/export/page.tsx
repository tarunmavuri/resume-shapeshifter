"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import PDFExportButton from "@/components/PDFExportButton";
import GapAnalysis from "@/components/GapAnalysis";
import ErrorBoundary from "@/components/ErrorBoundary";
import { tailoredResumeToMarkdown } from "@/lib/export/markdownExport";

export default function ExportPage() {
  const router = useRouter();
  const { tailoredResume, gapReport, jdProfile, resumeProfile, warningsAcknowledged, acknowledgeWarnings } =
    useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [mdDownloading, setMdDownloading] = useState(false);

  // EC-1.6.1: guard
  useEffect(() => {
    if (!tailoredResume || !resumeProfile) {
      router.replace("/input");
      return;
    }

    // EC-4.1.3: show modal only if there are unacknowledged risk flags
    const allBullets = tailoredResume.tailoredExperience.flatMap((e) => e.bullets);
    const hasRisk = allBullets.some(
      (b) => !b.unchanged && b.riskFlag && b.riskFlag.trim().length > 0
    );
    if (hasRisk && !warningsAcknowledged) {
      setShowModal(true);
    }
  }, [tailoredResume, resumeProfile, warningsAcknowledged, router]);

  if (!tailoredResume || !gapReport || !jdProfile || !resumeProfile) return null;

  const allBullets = tailoredResume.tailoredExperience.flatMap((e) => e.bullets);
  const changedCount = allBullets.filter((b) => !b.unchanged).length;
  const riskCount = allBullets.filter(
    (b) => !b.unchanged && b.riskFlag && b.riskFlag.trim().length > 0
  ).length;

  const handleMarkdownDownload = () => {
    setMdDownloading(true);
    try {
      const md = tailoredResumeToMarkdown(tailoredResume, resumeProfile);
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const name = resumeProfile.contact.name.replace(/\s+/g, "_");
      a.href = url;
      a.download = `${name}_Tailored_Resume.md`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setMdDownloading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-black flex flex-col page-enter">
      {/* EC-4.1.3: Risk confirmation modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-6">
          <div className="bg-white border border-black max-w-md w-full p-6 space-y-4 shadow-[6px_6px_0_#000]">
            <div className="flex items-center gap-3">
              <span className="text-3xl">⚠</span>
              <div>
                <h2 className="font-bold text-black text-lg">Review Required</h2>
                <p className="text-xs text-gray-500">
                  {riskCount} bullet{riskCount !== 1 ? "s" : ""} have truthfulness warnings
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              Some rewrites may have overstated your experience level. Please review the flagged
              bullets in the editor before exporting.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                id="modal-review-bullets"
                onClick={() => router.push("/editor")}
                className="w-full py-3 bg-black hover:bg-white hover:text-black text-white font-semibold border border-black transition-colors"
              >
                Review Flagged Bullets
              </button>
              <button
                id="modal-dismiss-warnings"
                onClick={() => {
                  acknowledgeWarnings();
                  setShowModal(false);
                }}
                className="w-full py-3 border border-black hover:bg-black hover:text-white text-black text-sm transition-colors"
              >
                I&apos;ve reviewed — dismiss warnings and export
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="border-b border-black px-6 py-4 flex items-center gap-3 sticky top-0 bg-white z-10">
        <button
          onClick={() => router.push("/editor")}
          className="text-gray-500 hover:text-black text-sm transition-colors"
          aria-label="Go back to editor"
        >
          ← Editor
        </button>
        <span className="text-gray-300">|</span>
        <span className="font-bold text-black">Step 4 — Export</span>
      </nav>

      <div className="max-w-5xl mx-auto w-full px-6 py-10 space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-black">Export Your Resume</h1>
          <p className="text-gray-500 text-sm">
            Download your tailored resume, a comparison document, or both together.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Bullets Changed", value: changedCount },
            { label: "Risk Warnings",   value: riskCount },
            { label: "Skills Listed",   value: tailoredResume.tailoredSkills.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="border border-black p-4 text-center shadow-[3px_3px_0_#000]"
            >
              <div className="text-3xl font-black text-black">{stat.value}</div>
              <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Download options */}
        <ErrorBoundary>
          <div className="border border-black p-6 space-y-5 shadow-[3px_3px_0_#000]">
            <h2 className="font-bold text-black uppercase tracking-wider text-sm">
              PDF Download
            </h2>
            <PDFExportButton />

            <hr className="border-gray-200" />

            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-black text-sm">Markdown Export</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Plain-text .md for GitHub, Notion, or further editing
                </p>
              </div>
              <button
                id="export-md-btn"
                onClick={handleMarkdownDownload}
                disabled={mdDownloading}
                aria-label="Download resume as Markdown file"
                className="px-5 py-2.5 border border-black text-sm font-semibold hover:bg-black hover:text-white transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {mdDownloading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Generating…
                  </>
                ) : (
                  "↓ Download .md"
                )}
              </button>
            </div>
          </div>
        </ErrorBoundary>

        {/* Gap reminder */}
        {gapReport && (
          <div className="space-y-3">
            <h2 className="font-bold text-black">Remaining Gaps to Address</h2>
            <GapAnalysis report={gapReport} />
          </div>
        )}

        {/* Start over */}
        <div className="flex justify-center pt-4">
          <button
            id="start-over"
            onClick={() => {
              useAppStore.getState().resetRun();
              router.push("/input");
            }}
            className="text-sm text-gray-400 hover:text-black underline underline-offset-2 transition-colors"
            aria-label="Start a new tailoring run"
          >
            Start a new tailoring run
          </button>
        </div>
      </div>
    </main>
  );
}
