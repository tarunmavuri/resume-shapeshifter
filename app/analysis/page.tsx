"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import ScoreCard from "@/components/ScoreCard";
import JDSummaryCard from "@/components/JDSummaryCard";
import GapAnalysis from "@/components/GapAnalysis";

export default function AnalysisPage() {
  const router = useRouter();
  const { resumeProfile, jdProfile, beforeScore, afterScore, tailoredResume, gapReport } =
    useAppStore();

  // EC-1.6.1: guard — redirect if no data
  useEffect(() => {
    if (!resumeProfile || !jdProfile || !beforeScore) {
      router.replace("/input");
    }
  }, [resumeProfile, jdProfile, beforeScore, router]);

  if (!resumeProfile || !jdProfile || !beforeScore) return null;

  const delta =
    afterScore ? afterScore.overallScore - beforeScore.overallScore : undefined;

  return (
    <main className="min-h-screen bg-white text-black flex flex-col">
      {/* Nav */}
      <nav className="border-b border-black px-6 py-4 flex items-center gap-3 sticky top-0 bg-white z-10">
        <button
          onClick={() => router.push("/input")}
          className="text-gray-500 hover:text-black text-sm transition-colors"
        >
          ← Back
        </button>
        <span className="text-gray-300">|</span>
        <span className="font-bold text-black">Step 2 — Analysis Dashboard</span>
        <div className="ml-auto flex gap-3">
          {tailoredResume && (
            <button
              id="go-to-editor"
              onClick={() => router.push("/editor")}
              className="text-sm font-semibold bg-black hover:bg-white hover:text-black border border-black text-white px-4 py-2 transition-colors"
            >
              Review Rewrites →
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto w-full px-6 py-10 space-y-8">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-black">Analysis Results</h1>
          <p className="text-gray-500 text-sm">
            Here's how your resume matches the job description — before and after tailoring.
          </p>
        </div>

        {/* Score comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ScoreCard score={beforeScore} label="Before Tailoring" />
          {afterScore && (
            <ScoreCard score={afterScore} label="After Tailoring" delta={delta} />
          )}
        </div>

        {/* Score improvement banner */}
        {delta !== undefined && delta > 0 && (
          <div className="border border-black bg-gray-50 p-4 flex items-center gap-3 shadow-[3px_3px_0_#000]">
            <span className="text-2xl">🎉</span>
            <div>
              <p className="font-bold text-black">
                Score improved by +{delta} points after tailoring!
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Review the specific rewrites in the editor, then export your tailored resume.
              </p>
            </div>
          </div>
        )}

        {/* JD summary */}
        <JDSummaryCard jd={jdProfile} />

        {/* Gap analysis — shown once tailoring is complete */}
        {gapReport && (
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-black">Skill Gaps Identified</h2>
            <GapAnalysis report={gapReport} />
          </div>
        )}

        {/* CTA */}
        {tailoredResume && (
          <div className="flex justify-end">
            <button
              id="analysis-next-cta"
              onClick={() => router.push("/editor")}
              className="px-8 py-4 bg-black hover:bg-white hover:text-black text-white font-bold border border-black transition-colors shadow-[3px_3px_0_#000]"
            >
              Review & Edit Rewrites →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
