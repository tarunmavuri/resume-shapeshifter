"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";

interface ResumeInputProps {
  value: string;
  onChange: (text: string) => void;
  onSampleLoad?: () => void;
}

const ACCEPTED_TYPES = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "text/plain": [".txt"],
};

export default function ResumeInput({ value, onChange, onSampleLoad }: ResumeInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [charCount, setCharCount] = useState(value.length);
  const [fileStatus, setFileStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [fileMessage, setFileMessage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pasteMode, setPasteMode] = useState(false);

  // Sync charCount when value changes externally
  useEffect(() => {
    setCharCount(value.length);
  }, [value]);

  // EC-1.5.4: strip HTML on paste
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const handlePaste = (e: ClipboardEvent) => {
      e.preventDefault();
      const raw = e.clipboardData?.getData("text/plain") ?? "";
      const stripped = raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      const nativeInputSetter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value"
      )?.set;
      nativeInputSetter?.call(el, stripped);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    el.addEventListener("paste", handlePaste);
    return () => el.removeEventListener("paste", handlePaste);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
    setCharCount(e.target.value.length);
    setFileName(null);
    setFileStatus("idle");
  };

  const handleLoadSample = async () => {
    try {
      const res = await fetch("/sample/sample-resume.txt");
      const text = await res.text();
      onChange(text);
      setCharCount(text.length);
      setFileName("sample-resume.txt");
      setFileStatus("done");
      setFileMessage(null);
      onSampleLoad?.();
    } catch {
      console.error("Failed to load sample resume");
    }
  };

  const processFile = useCallback(async (file: File) => {
    setFileStatus("loading");
    setFileName(file.name);
    setFileMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/extract-text", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? "Extraction failed");
      }

      const { text, warning } = await res.json() as { text: string; warning?: string };

      if (!text || text.trim().length < 50) {
        setFileStatus("error");
        setFileMessage("Could not extract readable text. Please paste manually.");
        return;
      }

      onChange(text);
      setCharCount(text.length);
      setFileStatus("done");

      if (warning) {
        setFileMessage(warning);
      }
    } catch (err) {
      setFileStatus("error");
      setFileMessage(err instanceof Error ? err.message : "File processing failed.");
    }
  }, [onChange]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      processFile(acceptedFiles[0]);
    }
  }, [processFile]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxFiles: 1,
    noClick: true, // We handle click ourselves
    noKeyboard: false,
  });

  const showDropzone = !value.trim() && !pasteMode;

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-black uppercase tracking-wider">
          Your Resume
        </label>
        <div className="flex items-center gap-3">
          {fileName && fileStatus === "done" && (
            <span className="text-xs text-gray-500 italic truncate max-w-[120px]">
              {fileName}
            </span>
          )}
          <button
            type="button"
            onClick={handleLoadSample}
            className="text-xs text-gray-500 hover:text-black transition-colors underline underline-offset-2"
            aria-label="Load sample resume"
          >
            Load sample
          </button>
        </div>
      </div>

      {/* Drop zone / textarea */}
      {showDropzone ? (
        <div
          {...getRootProps()}
          className={`flex-1 min-h-[400px] border border-black flex flex-col items-center justify-center gap-4 cursor-default transition-colors ${
            isDragActive ? "dropzone-active bg-gray-50" : "bg-white hover:bg-gray-50"
          }`}
        >
          <input {...getInputProps()} aria-label="Upload resume file" />
          <div className="text-center space-y-2 px-6">
            <div className="text-3xl">{isDragActive ? "📂" : "📄"}</div>
            <p className="text-sm font-semibold text-black">
              {isDragActive ? "Drop your resume here" : "Drop PDF, DOCX, or TXT"}
            </p>
            <p className="text-xs text-gray-500">or</p>
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={open}
                className="text-xs font-semibold border border-black px-3 py-1.5 hover:bg-black hover:text-white transition-colors"
                aria-label="Browse files to upload"
              >
                Browse files
              </button>
              <span className="text-xs text-gray-400 self-center">or</span>
              <button
                type="button"
                onClick={() => {
                  setPasteMode(true);
                  setTimeout(() => textareaRef.current?.focus(), 50);
                }}
                className="text-xs font-semibold border border-gray-300 px-3 py-1.5 hover:border-black transition-colors text-gray-600 hover:text-black"
              >
                Paste text
              </button>
            </div>
          </div>

          {fileStatus === "loading" && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              Extracting text from {fileName}…
            </div>
          )}
          {fileStatus === "error" && (
            <p className="text-xs text-black font-semibold">⚠ {fileMessage}</p>
          )}
        </div>
      ) : (
        <div {...getRootProps()} className="flex-1 flex flex-col">
          <input {...getInputProps()} aria-label="Upload resume file" />
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            placeholder="Paste your resume here (plain text)…"
            className={`flex-1 min-h-[400px] resize-none border border-black bg-white text-black placeholder:text-gray-400 text-sm p-4 leading-relaxed focus:outline-none focus:ring-1 focus:ring-black transition-all ${
              isDragActive ? "bg-gray-50" : ""
            }`}
            aria-label="Resume text input"
          />
          {isDragActive && (
            <div className="absolute inset-0 border-2 border-black bg-gray-50/90 flex items-center justify-center pointer-events-none">
              <p className="text-sm font-bold">Drop to replace with file content</p>
            </div>
          )}
        </div>
      )}

      {/* Footer status */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          {charCount > 0 ? `${charCount.toLocaleString()} characters` : "No content yet"}
        </span>
        <div className="flex items-center gap-2">
          {fileStatus === "done" && fileMessage && (
            <span className="text-black font-semibold">⚠ {fileMessage}</span>
          )}
          {charCount > 0 && charCount < 200 && !fileMessage && (
            <span className="text-black font-semibold">⚠ Resume seems short — paste more content</span>
          )}
        </div>
      </div>
    </div>
  );
}
