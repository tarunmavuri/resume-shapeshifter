"use client";

import { useEffect, useRef, useState } from "react";
import type { MatchScore } from "@/lib/schemas";

interface ScoreCardProps {
  score: MatchScore;
  label?: string;
  delta?: number;
}

const scoreLabel = (score: number) => {
  if (score >= 90) return "Excellent Match";
  if (score >= 75) return "Strong Match";
  if (score >= 60) return "Moderate Match";
  if (score >= 40) return "Weak Match";
  return "Very Low Match";
};

const SUB_SCORE_TOOLTIPS: Record<string, string> = {
  "Skill Coverage":   "How many required & preferred skills appear in your resume (35% weight)",
  "Responsibilities": "How closely your experience matches listed responsibilities (25% weight)",
  "Keywords":         "Presence of JD-specific keywords in your bullet points (20% weight)",
  "Seniority Fit":    "Years of experience + leadership signals vs. JD seniority level (10% weight)",
};

/** Animated number that counts up from 0 to `value` on mount */
function CountUp({ value, duration = 600 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const frame = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frame.current = requestAnimationFrame(step);
      }
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [value, duration]);

  return <>{display}</>;
}

const SubScore = ({ label, value }: { label: string; value: number }) => (
  <div className="flex items-center gap-3">
    <span
      className="text-xs text-gray-500 w-32 shrink-0 cursor-default"
      data-tooltip={SUB_SCORE_TOOLTIPS[label]}
      aria-label={`${label}: ${value} out of 100`}
    >
      {label}
    </span>
    <div
      className="flex-1 h-2 bg-gray-100 border border-black overflow-hidden"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-black transition-all duration-700 ease-out"
        style={{ width: `${Math.max(3, Math.min(100, value))}%` }}
      />
    </div>
    <span className="text-xs text-black font-bold w-8 text-right tabular-nums">{value}</span>
  </div>
);

export default function ScoreCard({ score, label, delta }: ScoreCardProps) {
  const clamped = Math.max(0, Math.min(100, score.overallScore));

  return (
    <div className="border border-black p-6 bg-white space-y-5 shadow-[3px_3px_0_#000] page-enter">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-black uppercase tracking-widest mb-1">
            {label ?? "Match Score"}
          </p>
          <p className="text-gray-500 text-xs">{scoreLabel(clamped)}</p>
        </div>
        <div className="text-right">
          <div
            className="text-5xl font-black text-black tabular-nums score-animate"
            aria-label={`Score: ${clamped} out of 100`}
          >
            <CountUp value={clamped} />
          </div>
          <div className="text-gray-400 text-xs">/ 100</div>
          {delta !== undefined && delta !== 0 && (
            <div className="text-xs font-bold mt-1 text-black">
              {delta > 0 ? `↑ +${delta}` : `↓ ${delta}`} pts
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div
        className="h-3 bg-gray-100 border border-black overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Overall match score"
      >
        <div
          className="h-full bg-black transition-all duration-700 ease-out"
          style={{ width: `${Math.max(3, clamped)}%` }}
        />
      </div>

      {/* Sub-scores */}
      <div className="space-y-2.5 pt-1">
        <SubScore label="Skill Coverage"   value={score.skillCoverageScore} />
        <SubScore label="Responsibilities" value={score.responsibilityAlignmentScore} />
        <SubScore label="Keywords"         value={score.keywordScore} />
        <SubScore label="Seniority Fit"    value={score.seniorityScore} />
      </div>

      {/* Explanation */}
      <p className="text-xs text-gray-600 leading-relaxed border-t border-gray-200 pt-4">
        {score.explanation}
      </p>

      {/* Critical gaps */}
      {score.criticalMissingRequirements.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-black uppercase tracking-wider">
            Critical gaps
          </p>
          <div className="flex flex-wrap gap-1.5">
            {score.criticalMissingRequirements.map((req) => (
              <span
                key={req}
                className="text-[10px] font-bold border border-black px-2 py-0.5 text-black"
              >
                {req}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
