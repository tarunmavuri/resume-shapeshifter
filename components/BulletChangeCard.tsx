"use client";

import type { TailoredBullet } from "@/lib/schemas";
import TruthfulnessWarning from "./TruthfulnessWarning";

interface BulletChangeCardProps {
  bullet: TailoredBullet;
  onEdit?: (bulletId: string, newText: string) => void;
}

// ─── B&W confidence config ────────────────────────────────────────────────────
const confidenceConfig = {
  high:   { label: "High",   cls: "badge-conf-high" },
  medium: { label: "Medium", cls: "badge-conf-medium" },
  low:    { label: "Low",    cls: "badge-conf-low" },
  manual: { label: "Edited", cls: "badge-conf-medium" },
};

export default function BulletChangeCard({ bullet, onEdit }: BulletChangeCardProps) {
  const conf = confidenceConfig[bullet.confidence] ?? confidenceConfig.medium;
  const hasRisk = !!(bullet.riskFlag && bullet.riskFlag.trim().length > 0);

  // Unchanged bullet — minimal display
  if (bullet.unchanged) {
    return (
      <div className="flex gap-3 py-2 px-3 border border-gray-200 bg-gray-50">
        <span className="text-gray-400 text-xs mt-0.5 shrink-0">—</span>
        <p className="text-xs text-gray-400 italic">{bullet.original}</p>
        <span className="ml-auto text-xs text-gray-400 shrink-0">unchanged</span>
      </div>
    );
  }

  return (
    <div
      className={`border p-4 space-y-3 ${
        hasRisk
          ? "border-black bg-gray-50 shadow-[3px_3px_0_#111]"  // risk: editorial offset
          : "border-gray-300 bg-white"
      }`}
    >
      {/* Original */}
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          Original
        </p>
        <p className="text-xs text-gray-500 line-through decoration-gray-400">
          {bullet.original}
        </p>
      </div>

      {/* Tailored */}
      <div className="space-y-1">
        <p className="text-[10px] font-bold text-black uppercase tracking-widest">
          Tailored
        </p>
        {onEdit ? (
          <textarea
            defaultValue={bullet.tailored}
            onChange={(e) => onEdit(bullet.bulletId, e.target.value)}
            className="w-full text-xs text-black bg-white border border-black p-2 resize-none leading-relaxed focus:outline-none focus:ring-1 focus:ring-black"
            rows={2}
            aria-label={`Edit tailored bullet for ${bullet.bulletId}`}
          />
        ) : (
          <p className="text-xs text-black font-medium">{bullet.tailored}</p>
        )}
      </div>

      {/* Truthfulness warning — collapsible (§4.1) */}
      {hasRisk && <TruthfulnessWarning reason={bullet.riskFlag!} />}

      {/* Meta row: confidence + keywords + reason */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-gray-200">
        {/* Confidence badge (§4.2) */}
        <span
          className={`text-[10px] font-bold px-2 py-0.5 ${conf.cls}`}
          aria-label={`Confidence: ${conf.label}`}
        >
          {conf.label}
        </span>

        {/* Keywords */}
        {bullet.keywordsAddressed.map((kw) => (
          <span
            key={kw}
            className="text-[10px] border border-black px-2 py-0.5 text-black"
          >
            {kw}
          </span>
        ))}

        {/* Change reason */}
        <span className="ml-auto text-[10px] text-gray-500 max-w-[220px] text-right leading-tight">
          {bullet.changeReason}
        </span>
      </div>
    </div>
  );
}
