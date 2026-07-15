import { NextRequest, NextResponse } from "next/server";
import { parseResumeLLM } from "@/lib/services/resumeParser";
import { parseJDLLM } from "@/lib/services/jdParser";
import { scoreResumeLLM } from "@/lib/services/matchScoring";
import { getLLMErrorMessage } from "@/lib/llm/callLLM";

// Force Node.js runtime — Groq SDK + better-sqlite3 require Node.js
export const runtime = "nodejs";

/**
 * POST /api/parse
 * Body: { resume: string, jobDescription: string }
 * Returns: { resumeProfile, jdProfile, beforeScore }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { resume, jobDescription } = body as {
      resume?: string;
      jobDescription?: string;
    };

    if (!resume || resume.trim().length < 50) {
      return NextResponse.json(
        { error: "Resume text is too short or missing." },
        { status: 400 }
      );
    }

    if (!jobDescription || jobDescription.trim().length < 30) {
      return NextResponse.json(
        { error: "Job description text is too short or missing." },
        { status: 400 }
      );
    }

    // Parse resume and JD in parallel
    const [resumeProfile, jdProfile] = await Promise.all([
      parseResumeLLM(resume),
      parseJDLLM(jobDescription),
    ]);

    // Score the match (before tailoring)
    const beforeScore = await scoreResumeLLM(resumeProfile, jdProfile, "before");

    return NextResponse.json({ resumeProfile, jdProfile, beforeScore });
  } catch (err) {
    console.error("[/api/parse] Error:", err);
    const message = getLLMErrorMessage(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
