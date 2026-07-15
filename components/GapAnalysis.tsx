"use client";

import type { GapReport, GapImportance, SuggestedAction } from "@/lib/schemas";

// ─── B&W importance config ────────────────────────────────────────────────────
const importanceConfig: Record<GapImportance, { label: string; cardCls: string; badgeCls: string }> = {
  high: {
    label: "HIGH",
    cardCls: "border-black bg-gray-50 shadow-[3px_3px_0_#111]",
    badgeCls: "badge-risk-high text-[10px] font-bold px-2 py-0.5",
  },
  medium: {
    label: "MED",
    cardCls: "border-black bg-white",
    badgeCls: "badge-risk-medium text-[10px] font-bold px-2 py-0.5",
  },
  low: {
    label: "LOW",
    cardCls: "border-gray-300 bg-white",
    badgeCls: "badge-risk-low text-[10px] font-bold px-2 py-0.5",
  },
};

// ─── Action labels (§4.5) ─────────────────────────────────────────────────────
const actionLabels: Record<SuggestedAction, { text: string; pillCls: string }> = {
  add_if_true:          { text: "Add if you have this experience",        pillCls: "border-black text-black" },
  leave_out:            { text: "Leave out if not true",                  pillCls: "border-black bg-black text-white" },
  mention_in_skills:    { text: "Mention in skills section if familiar",  pillCls: "border-gray-400 text-gray-600" },
  add_project_bullet:   { text: "Add a project bullet if applicable",     pillCls: "border-gray-400 text-gray-600" },
  address_in_interview: { text: "Prepare to address in interview",        pillCls: "border-gray-300 text-gray-500" },
};

interface GapAnalysisProps {
  report: GapReport;
}

export default function GapAnalysis({ report }: GapAnalysisProps) {
  // Zero-state
  if (report.gaps.length === 0) {
    return (
      <div className="border border-black p-6 text-center shadow-[3px_3px_0_#111]">
        <div className="text-3xl mb-2">✓</div>
        <p className="font-bold text-black">No critical gaps found</p>
        <p className="text-xs text-gray-500 mt-1">
          Your resume covers all key requirements in this job description.
        </p>
      </div>
    );
  }

  // Sort: high → medium → low
  const sorted = [...report.gaps].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.importance] - order[b.importance];
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black pb-2">
        <p className="text-xs font-bold text-black uppercase tracking-widest">
          Gap Analysis
        </p>
        <div className="flex items-center gap-3 text-xs">
          <span className="font-bold text-black">
            {report.highPriorityCount} high priority
          </span>
          <span className="text-gray-400">{report.totalGapCount} total</span>
        </div>
      </div>

      {/* Gap cards */}
      <div className="space-y-3">
        {sorted.map((gap, i) => {
          const cfg = importanceConfig[gap.importance];
          const action = actionLabels[gap.suggestedAction];
          return (
            <div key={i} className={`border p-4 space-y-2 ${cfg.cardCls}`}>
              {/* Name + importance badge */}
              <div className="flex items-start gap-2">
                <span className="font-bold text-sm text-black flex-1">{gap.name}</span>
                <span className={cfg.badgeCls}>{cfg.label}</span>
              </div>

              {/* JD evidence */}
              <p className="text-xs text-gray-600 pl-1">
                <span className="font-semibold text-black">JD says: </span>
                {gap.jdEvidence}
              </p>

              {/* Resume evidence */}
              {gap.resumeEvidence && (
                <p className="text-xs text-gray-500 pl-1">
                  <span className="font-semibold text-black">Resume shows: </span>
                  {gap.resumeEvidence}
                </p>
              )}

              {/* Suggested action pill (§4.5) */}
              <div className="pt-1">
                <span
                  className={`inline-block text-[10px] border px-2 py-0.5 font-medium ${action.pillCls}`}
                >
                  → {action.text}
                </span>
              </div>

              {/* Safety flag */}
              {!gap.canSafelyAdd && (
                <p className="text-[10px] text-black font-semibold pl-1">
                  ⚠ Do not add without genuine experience
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
