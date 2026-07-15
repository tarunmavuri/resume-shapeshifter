"use client";

import { useState } from "react";

interface JDInputProps {
  value: string;
  onChange: (text: string) => void;
  onSampleLoad?: () => void;
}

export default function JDInput({ value, onChange, onSampleLoad }: JDInputProps) {
  const [charCount, setCharCount] = useState(value.length);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleLoadSample = async () => {
    try {
      const res = await fetch("/sample/sample-jd.txt");
      const text = await res.text();
      onChange(text);
      setCharCount(text.length);
      onSampleLoad?.();
    } catch {
      console.error("Failed to load sample JD");
    }
  };

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-black uppercase tracking-wider">
          Job Description
        </label>
        <button
          type="button"
          onClick={handleLoadSample}
          className="text-xs text-gray-500 hover:text-black transition-colors underline underline-offset-2"
        >
          Load sample
        </button>
      </div>

      <textarea
        value={value}
        onChange={handleChange}
        placeholder="Paste the job description here…"
        className="flex-1 min-h-[400px] resize-none border border-black bg-white text-black placeholder:text-gray-400 text-sm p-4 leading-relaxed focus:outline-none focus:ring-1 focus:ring-black transition-all"
        aria-label="Job description text input"
      />

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{charCount > 0 ? `${charCount.toLocaleString()} characters` : "No content yet"}</span>
        {charCount > 0 && charCount < 150 && (
          <span className="text-black font-semibold">⚠ JD seems very short</span>
        )}
      </div>
    </div>
  );
}
