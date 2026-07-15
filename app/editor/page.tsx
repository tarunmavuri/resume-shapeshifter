"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import SideBySideDiff from "@/components/SideBySideDiff";
import GapAnalysis from "@/components/GapAnalysis";

export default function EditorPage() {
  const router = useRouter();
  const { tailoredResume, gapReport, resumeProfile, jdProfile } = useAppStore();

  // EC-1.6.1: guard
  useEffect(() => {
    if (!tailoredResume || !resumeProfile) {
      router.replace("/input");
    }
  }, [tailoredResume, resumeProfile, router]);

  if (!tailoredResume || !gapReport || !jdProfile) return null;

  // Count risk-flagged bullets
  const allBullets = tailoredResume.tailoredExperience.flatMap((e) => e.bullets);
  const riskCount = allBullets.filter(
    (b) => !b.unchanged && b.riskFlag && b.riskFlag.trim().length > 0
  ).length;
  const highRiskPct = allBullets.length > 0 ? riskCount / allBullets.length : 0;

  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      {/* ─── Nav ──────────────────────────────────────────────── */}
      <nav className="border-b border-black px-6 py-4 flex items-center gap-3 sticky top-0 bg-white z-10">
        <button
          onClick={() => router.push("/analysis")}
          className="text-gray-500 hover:text-black text-sm transition-colors"
        >
          ← Analysis
        </button>
        <span className="text-gray-300">|</span>
        <span className="font-bold text-black">Step 3 — Review &amp; Edit Rewrites</span>

        {/* Risk indicator in nav */}
        {riskCount > 0 && (
          <span className="ml-2 text-xs font-bold border border-black px-2 py-0.5">
            ⚠ {riskCount} risk{riskCount !== 1 ? "s" : ""}
          </span>
        )}

        <button
          id="go-to-export"
          onClick={() => router.push("/export")}
          className="ml-auto text-sm font-bold bg-black text-white px-5 py-2 hover:bg-gray-900 border border-black transition-colors"
        >
          Export PDF →
        </button>
      </nav>

      <div className="max-w-7xl mx-auto w-full px-6 py-10 space-y-8">
        {/* ─── Header ───────────────────────────────────────────── */}
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-black">Bullet Rewrites</h1>
          <p className="text-gray-500 text-sm">
            Review every change below. You can edit tailored bullets directly.
            Warnings highlight where the AI may have overstated your experience.
          </p>
        </div>

        {/* ─── High-risk banner (EC-4.1.1) ──────────────────────── */}
        {highRiskPct > 0.5 && (
          <div className="border border-black p-4 flex items-start gap-3 shadow-[3px_3px_0_#111] bg-gray-50">
            <span className="text-black text-xl shrink-0 font-bold">⚠</span>
            <div>
              <p className="font-bold text-black">
                Significant rewrites required for this role
              </p>
              <p className="text-xs text-gray-600 mt-1">
                More than half the bullets have been significantly changed. Please review each
                warning carefully — especially those marked Low confidence — before exporting.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* ─── Bullet diff (2/3) ──────────────────────────────── */}
          <div className="xl:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-black pb-2">
              <h2 className="text-lg font-bold text-black">Bullet Changes</h2>
              <p className="text-xs text-gray-500">
                {allBullets.filter((b) => !b.unchanged).length} changed
                &nbsp;·&nbsp;{riskCount} flagged
              </p>
            </div>
            <SideBySideDiff tailored={tailoredResume} />
          </div>

          {/* ─── Gap analysis sidebar (1/3) ─────────────────────── */}
          <div className="xl:col-span-1">
            <h2 className="text-lg font-bold text-black mb-4 border-b border-black pb-2">
              Skill Gaps
            </h2>
            <GapAnalysis report={gapReport} />
          </div>
        </div>
      </div>
    </main>
  );
}
