"use client";

import { useState } from "react";

interface TruthfulnessWarningProps {
  reason: string;
}

/**
 * Collapsible truthfulness warning banner.
 * Always shows the icon + label; expands to show reason on click.
 */
export default function TruthfulnessWarning({ reason }: TruthfulnessWarningProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border border-black bg-gray-50">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-100 transition-colors"
        aria-expanded={expanded}
        aria-label="Toggle truthfulness warning"
      >
        <span className="shrink-0 font-bold text-sm">⚠</span>
        <span className="text-xs font-bold text-black uppercase tracking-wide">
          Truthfulness Warning
        </span>
        <span className="ml-auto text-gray-500 text-xs">{expanded ? "▲" : "▼"}</span>
      </button>
      {expanded && (
        <div className="px-3 pb-3 border-t border-gray-200">
          <p className="text-xs text-gray-700 mt-2 leading-relaxed">{reason}</p>
        </div>
      )}
    </div>
  );
}
