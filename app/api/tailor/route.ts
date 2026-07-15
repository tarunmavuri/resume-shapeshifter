import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import {
  ResumeProfileSchema,
  JobDescriptionProfileSchema,
  TailoringRunSchema,
} from "@/lib/schemas";
import { tailorResumeLLM } from "@/lib/services/tailoring";
import { scoreResumeLLM } from "@/lib/services/matchScoring";
import { analyseGapsLLM } from "@/lib/services/gapAnalysis";
import { getLLMErrorMessage } from "@/lib/llm/callLLM";
import { saveTailoringRun } from "@/lib/db/queries";

// Force Node.js runtime — better-sqlite3 + Groq require Node.js
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate inputs
    const resumeParsed = ResumeProfileSchema.safeParse(body.resumeProfile);
    const jdParsed = JobDescriptionProfileSchema.safeParse(body.jdProfile);

    if (!resumeParsed.success || !jdParsed.success) {
      return NextResponse.json(
        {
          error: "Invalid input data",
          details: {
            resume: resumeParsed.success ? null : resumeParsed.error.flatten(),
            jd: jdParsed.success ? null : jdParsed.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    const resume = resumeParsed.data;
    const jd = jdParsed.data;

    // Run tailoring pipeline with real LLM services
    // Note: tailoring must come first since gap analysis uses the tailored resume
    const tailoredResume = await tailorResumeLLM(resume, jd);

    const [afterScore, gapReport] = await Promise.all([
      scoreResumeLLM(resume, jd, "after"),
      analyseGapsLLM(resume, jd, tailoredResume),
    ]);

    // Build TailoringRun (beforeScore passed in from the client parse step)
    const beforeScore = body.beforeScore
      ? body.beforeScore
      : {
          overallScore: 0,
          skillCoverageScore: 0,
          responsibilityAlignmentScore: 0,
          keywordScore: 0,
          seniorityScore: 0,
          criticalMissingRequirements: [],
          explanation: "",
          scoredAt: "before" as const,
        };

    const run = TailoringRunSchema.parse({
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      resumeProfile: resume,
      jdProfile: jd,
      beforeScore,
      tailoredResume,
      afterScore,
      gapReport,
      warningsAcknowledged: false,
    });

    // Persist to SQLite (§4.4) — non-fatal
    try {
      saveTailoringRun(run);
    } catch (dbErr) {
      console.error("[/api/tailor] DB persist failed:", dbErr);
    }

    return NextResponse.json({
      tailoredResume: run.tailoredResume,
      afterScore: run.afterScore,
      gapReport: run.gapReport,
      runId: run.id,
    });
  } catch (err) {
    console.error("[/api/tailor] Error:", err);
    const message = getLLMErrorMessage(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
