"use client";

import type { TailoredResume } from "@/lib/schemas";
import BulletChangeCard from "./BulletChangeCard";
import { useAppStore } from "@/lib/store";

interface SideBySideDiffProps {
  tailored: TailoredResume;
}

export default function SideBySideDiff({ tailored }: SideBySideDiffProps) {
  const updateBullet = useAppStore((s) => s.updateTailoredBulletText);

  // Count risk-flagged bullets for a per-experience summary
  const totalRisk = tailored.tailoredExperience
    .flatMap((e) => e.bullets)
    .filter((b) => !b.unchanged && b.riskFlag && b.riskFlag.trim().length > 0)
    .length;

  return (
    <div className="space-y-10">
      {/* Risk summary banner */}
      {totalRisk > 0 && (
        <div className="flex items-start gap-3 border border-black px-4 py-3 bg-gray-50 shadow-[3px_3px_0_#111]">
          <span className="font-bold text-sm shrink-0">⚠</span>
          <p className="text-sm text-black">
            <span className="font-bold">{totalRisk} bullet{totalRisk !== 1 ? "s" : ""}</span>
            {" "}flagged for truthfulness review. Check each warning before exporting.
          </p>
        </div>
      )}

      {tailored.tailoredExperience.map((exp) => (
        <div key={`${exp.company}-${exp.startDate}`} className="space-y-4">
          {/* Experience header */}
          <div className="border-b border-black pb-2 flex items-baseline gap-2">
            <h3 className="font-bold text-black truncate max-w-[200px]" title={exp.title}>
              {exp.title}
            </h3>
            <span className="text-gray-400">@</span>
            <span className="font-medium text-black truncate max-w-[200px]" title={exp.company}>
              {exp.company}
            </span>
            <span className="text-gray-500 text-xs ml-auto shrink-0">
              {exp.startDate} – {exp.endDate}
            </span>
          </div>

          {/* Confidence legend */}
          <div className="flex items-center gap-4 text-[10px] text-gray-500 font-medium uppercase tracking-widest px-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-black inline-block" /> High
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 border border-black inline-block" /> Medium
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 border border-gray-400 inline-block" /> Low / Risk
            </span>
          </div>

          {/* Bullets */}
          <div className="space-y-3">
            {exp.bullets.map((bullet) => (
              <BulletChangeCard
                key={bullet.bulletId}
                bullet={bullet}
                onEdit={updateBullet}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
