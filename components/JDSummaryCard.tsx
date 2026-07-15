"use client";

import type { JobDescriptionProfile } from "@/lib/schemas";

const TagList = ({ items, variant }: { items: string[]; variant: "primary" | "secondary" }) => {
  if (items.length === 0) return <span className="text-xs text-gray-400">None listed</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className={`text-xs px-2 py-0.5 border ${
            variant === "primary"
              ? "border-black text-black font-semibold"
              : "border-gray-300 text-gray-500"
          }`}
        >
          {item}
        </span>
      ))}
    </div>
  );
};

export default function JDSummaryCard({ jd }: { jd: JobDescriptionProfile }) {
  return (
    <div className="border border-black p-6 bg-white space-y-5 shadow-[3px_3px_0_#000]">
      {/* Header */}
      <div>
        <p className="text-xs font-bold text-black uppercase tracking-widest mb-1">
          Job Description Analysis
        </p>
        <h2 className="text-xl font-bold text-black">{jd.jobTitle}</h2>
        {jd.company && (
          <p className="text-sm text-gray-500 mt-0.5">@ {jd.company}</p>
        )}
        {jd.seniorityLevel && (
          <span className="inline-block mt-2 text-xs border border-black px-2 py-0.5 font-bold uppercase">
            {jd.seniorityLevel} level
          </span>
        )}
      </div>

      {/* Required Skills */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-black uppercase tracking-wider">
          Required Skills
        </p>
        <TagList
          items={jd.requiredSkills}
          variant="primary"
        />
      </div>

      {/* Preferred Skills */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-black uppercase tracking-wider">
          Preferred Skills
        </p>
        <TagList
          items={jd.preferredSkills}
          variant="secondary"
        />
      </div>

      {/* Tools */}
      {jd.tools.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-black uppercase tracking-wider">
            Tools & Technologies
          </p>
          <TagList
            items={jd.tools}
            variant="secondary"
          />
        </div>
      )}

      {/* Responsibilities */}
      {jd.responsibilities.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-black uppercase tracking-wider">
            Key Responsibilities
          </p>
          <ul className="space-y-1">
            {jd.responsibilities.map((r, i) => (
              <li key={i} className="text-xs text-gray-600 flex gap-2">
                <span className="text-black shrink-0 mt-0.5">▪</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
