"use client";

import { useState, useEffect } from "react";

interface ErrorToastProps {
  message: string | null;
  onDismiss: () => void;
  /** Auto-dismiss after ms (default: 0 = never) */
  autoDismissMs?: number;
}

/**
 * Dismissible error banner — renders at the top of its container.
 * Shows only when `message` is non-null/non-empty.
 */
export default function ErrorToast({
  message,
  onDismiss,
  autoDismissMs = 0,
}: ErrorToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);
      if (autoDismissMs > 0) {
        const t = setTimeout(() => {
          setVisible(false);
          setTimeout(onDismiss, 300); // wait for fade-out
        }, autoDismissMs);
        return () => clearTimeout(t);
      }
    } else {
      setVisible(false);
    }
  }, [message, autoDismissMs, onDismiss]);

  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`
        flex items-start gap-3 px-4 py-3
        border border-black bg-white
        shadow-[3px_3px_0_#111]
        text-sm text-black
        transition-opacity duration-300
        ${visible ? "opacity-100" : "opacity-0"}
      `}
    >
      <span className="shrink-0 font-bold text-base leading-none mt-0.5">⚠</span>
      <p className="flex-1 leading-relaxed">{message}</p>
      <button
        onClick={() => {
          setVisible(false);
          setTimeout(onDismiss, 300);
        }}
        aria-label="Dismiss error"
        className="shrink-0 text-gray-500 hover:text-black font-bold text-lg leading-none transition-colors"
      >
        ×
      </button>
    </div>
  );
}
