"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  ResumeProfile,
  JobDescriptionProfile,
  MatchScore,
  TailoredResume,
  GapReport,
} from "@/lib/schemas";

export type AppStep = "input" | "analysis" | "editor" | "export";

interface AppState {
  // Raw inputs
  resumeRaw: string;
  jdRaw: string;

  // Parsed & scored data
  resumeProfile: ResumeProfile | null;
  jdProfile: JobDescriptionProfile | null;
  beforeScore: MatchScore | null;
  tailoredResume: TailoredResume | null;
  afterScore: MatchScore | null;
  gapReport: GapReport | null;

  // Navigation
  currentStep: AppStep;

  // Guardrails (EC-4.1.3: acknowledgement per run)
  warningsAcknowledged: boolean;

  // Hydration guard (EC-1.4.3)
  _hydrated: boolean;

  // Actions
  setResumeRaw: (text: string) => void;
  setJdRaw: (text: string) => void;
  setAnalysisResults: (
    resumeProfile: ResumeProfile,
    jdProfile: JobDescriptionProfile,
    beforeScore: MatchScore
  ) => void;
  setTailoringResults: (
    tailoredResume: TailoredResume,
    afterScore: MatchScore,
    gapReport: GapReport
  ) => void;
  /** EC-X.3: update a single tailored bullet text in place */
  updateTailoredBulletText: (bulletId: string, newText: string) => void;
  acknowledgeWarnings: () => void;
  setStep: (step: AppStep) => void;
  /** EC-1.4.1: full reset before starting a new run */
  resetRun: () => void;
  setHydrated: () => void;
}

const initialState: Omit<
  AppState,
  | "setResumeRaw"
  | "setJdRaw"
  | "setAnalysisResults"
  | "setTailoringResults"
  | "updateTailoredBulletText"
  | "acknowledgeWarnings"
  | "setStep"
  | "resetRun"
  | "setHydrated"
> = {
  resumeRaw: "",
  jdRaw: "",
  resumeProfile: null,
  jdProfile: null,
  beforeScore: null,
  tailoredResume: null,
  afterScore: null,
  gapReport: null,
  currentStep: "input",
  warningsAcknowledged: false,
  _hydrated: false,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setResumeRaw: (text) => set({ resumeRaw: text }),
      setJdRaw: (text) => set({ jdRaw: text }),

      setAnalysisResults: (resumeProfile, jdProfile, beforeScore) =>
        set({ resumeProfile, jdProfile, beforeScore, currentStep: "analysis" }),

      setTailoringResults: (tailoredResume, afterScore, gapReport) =>
        set({ tailoredResume, afterScore, gapReport, currentStep: "editor" }),

      updateTailoredBulletText: (bulletId, newText) => {
        const { tailoredResume } = get();
        if (!tailoredResume) return;
        const updated = {
          ...tailoredResume,
          tailoredExperience: tailoredResume.tailoredExperience.map((exp) => ({
            ...exp,
            bullets: exp.bullets.map((b) =>
              b.bulletId === bulletId
                ? { ...b, tailored: newText, confidence: "manual" as const, riskFlag: undefined }
                : b
            ),
          })),
        };
        set({ tailoredResume: updated });
      },

      acknowledgeWarnings: () => set({ warningsAcknowledged: true }),

      setStep: (step) => set({ currentStep: step }),

      resetRun: () =>
        set({
          resumeProfile: null,
          jdProfile: null,
          beforeScore: null,
          tailoredResume: null,
          afterScore: null,
          gapReport: null,
          currentStep: "input",
          warningsAcknowledged: false,
        }),

      setHydrated: () => set({ _hydrated: true }),
    }),
    {
      name: "resume-shapeshifter-session",
      // EC-1.4.2: wrap storage with quota error handling
      storage: {
        getItem: (name) => {
          try {
            const item = localStorage.getItem(name);
            return item ? JSON.parse(item) : null;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            localStorage.setItem(name, JSON.stringify(value));
          } catch (e) {
            if (e instanceof DOMException && e.name === "QuotaExceededError") {
              console.warn(
                "[Store] localStorage quota exceeded — session will be in-memory only."
              );
            }
          }
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
      // EC-1.4.3: skip hydration on server; rehydrate manually on client
      skipHydration: true,
    }
  )
);
