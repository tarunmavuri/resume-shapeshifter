"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ResumeInput from "@/components/ResumeInput";
import JDInput from "@/components/JDInput";
import { useAppStore } from "@/lib/store";
import ErrorBoundary from "@/components/ErrorBoundary";

const STEPS = [
  { label: "Parse",  detail: "Reading your resume & JD…" },
  { label: "Score",  detail: "Computing initial match score…" },
  { label: "Tailor", detail: "Rewriting bullets with AI…" },
  { label: "Gaps",   detail: "Identifying skill gaps…" },
];

function InputPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const isDemo = params.get("demo") === "true";

  const { resumeRaw, jdRaw, setResumeRaw, setJdRaw, setAnalysisResults, setTailoringResults, resetRun } =
    useAppStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [demoLoaded, setDemoLoaded] = useState(false);
  const submitRef = useRef(false);

  const canSubmit = resumeRaw.trim().length > 100 && jdRaw.trim().length > 50;

  // §5.3 Demo auto-load: when ?demo=true, auto-fill both inputs
  useEffect(() => {
    if (!isDemo || demoLoaded) return;

    const loadDemo = async () => {
      try {
        const [resumeRes, jdRes] = await Promise.all([
          fetch("/sample/sample-resume.txt"),
          fetch("/sample/sample-jd.txt"),
        ]);
        const [resumeText, jdText] = await Promise.all([
          resumeRes.text(),
          jdRes.text(),
        ]);
        setResumeRaw(resumeText);
        setJdRaw(jdText);
        setDemoLoaded(true);
      } catch {
        console.error("Failed to load demo data");
      }
    };

    loadDemo();
  }, [isDemo, demoLoaded, setResumeRaw, setJdRaw]);

  const handleSubmit = async () => {
    if (submitRef.current || !canSubmit) return;
    submitRef.current = true;
    setIsSubmitting(true);
    setError(null);

    resetRun();
    setResumeRaw(resumeRaw);
    setJdRaw(jdRaw);

    try {
      // Step 1+2: Parse + before-score
      setCurrentStep(0);
      const parseRes = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume: resumeRaw, jobDescription: jdRaw }),
      });

      if (!parseRes.ok) {
        const data = await parseRes.json();
        throw new Error(data.error ?? "Parsing failed. Please try again.");
      }

      const { resumeProfile, jdProfile, beforeScore } = await parseRes.json();
      setCurrentStep(1);
      setAnalysisResults(resumeProfile, jdProfile, beforeScore);

      // Step 3: Tailor
      setCurrentStep(2);
      const tailorRes = await fetch("/api/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeProfile, jdProfile, beforeScore }),
      });

      if (!tailorRes.ok) {
        const data = await tailorRes.json();
        throw new Error(data.error ?? "Tailoring failed. Please try again.");
      }

      setCurrentStep(3);
      const { tailoredResume, afterScore, gapReport } = await tailorRes.json();
      setTailoringResults(tailoredResume, afterScore, gapReport);

      router.push("/analysis");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      submitRef.current = false;
      setIsSubmitting(false);
      setCurrentStep(-1);
    }
  };

  return (
    <main className="min-h-screen bg-white text-black flex flex-col page-enter">
      {/* Nav */}
      <nav className="border-b border-black px-6 py-4 flex items-center gap-3 sticky top-0 bg-white z-10">
        <a href="/" className="text-gray-500 hover:text-black text-sm transition-colors">
          ← Home
        </a>
        <span className="text-gray-300">|</span>
        <span className="font-bold text-black">
          Step 1 — Enter Your Details
          {isDemo && (
            <span className="ml-2 text-xs font-normal text-gray-500 border border-gray-300 px-1.5 py-0.5">
              DEMO
            </span>
          )}
        </span>
      </nav>

      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 flex flex-col gap-8">
        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-black">
            {isDemo ? "Demo — Sample Data Pre-Loaded" : "Tailoring Setup"}
          </h1>
          <p className="text-gray-500 text-sm">
            {isDemo
              ? "We've loaded a sample resume and job description. Hit \"Analyse\" to see the full AI tailoring pipeline in action."
              : "Paste your resume and the job description below. Our AI will analyse both and tailor your resume with real-time LLM rewrites."}
          </p>
        </div>

        {/* Two-column inputs */}
        <ErrorBoundary>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
            <ResumeInput value={resumeRaw} onChange={setResumeRaw} />
            <JDInput value={jdRaw} onChange={setJdRaw} />
          </div>
        </ErrorBoundary>

        {/* Error display */}
        {error && (
          <div
            role="alert"
            className="border border-black bg-white p-4 text-sm text-black font-semibold shadow-[3px_3px_0_#000]"
          >
            ⚠ {error}
          </div>
        )}

        {/* Progress steps */}
        {isSubmitting && (
          <div
            className="border border-black bg-white p-4 shadow-[3px_3px_0_#000]"
            aria-live="polite"
            aria-label="AI processing progress"
          >
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              AI Processing…
            </p>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {STEPS.map((step, i) => (
                <div key={step.label} className="flex items-center gap-2 shrink-0">
                  <div
                    className={`w-6 h-6 flex items-center justify-center text-xs font-bold transition-colors ${
                      i < currentStep
                        ? "bg-black text-white"
                        : i === currentStep
                        ? "bg-black text-white animate-pulse"
                        : "border border-gray-300 text-gray-400"
                    }`}
                  >
                    {i < currentStep ? "✓" : i + 1}
                  </div>
                  <div>
                    <p className={`text-xs font-semibold ${
                      i === currentStep ? "text-black" : i < currentStep ? "text-gray-900" : "text-gray-400"
                    }`}>
                      {step.label}
                    </p>
                    {i === currentStep && (
                      <p className="text-xs text-gray-500">{step.detail}</p>
                    )}
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`w-8 h-px mx-1 ${i < currentStep ? "bg-black" : "bg-gray-300"}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex items-center justify-between pb-4">
          {!canSubmit && !isSubmitting && (
            <p className="text-xs text-gray-400">
              {resumeRaw.trim().length < 100 && "Add more resume content"}
              {resumeRaw.trim().length >= 100 && jdRaw.trim().length < 50 && "Add the job description"}
            </p>
          )}
          <div className="ml-auto">
            <button
              id="analyze-button"
              onClick={handleSubmit}
              disabled={!canSubmit || isSubmitting}
              aria-label="Analyse resume and job description with AI"
              className="px-8 py-4 bg-black text-white font-bold hover:bg-white hover:text-black border border-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[3px_3px_0_#000]"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analysing…
                </span>
              ) : isDemo ? (
                "Run Demo Analysis →"
              ) : (
                "Analyse My Resume →"
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function InputPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
      </main>
    }>
      <InputPageInner />
    </Suspense>
  );
}
