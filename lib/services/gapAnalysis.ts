import { callLLM } from "@/lib/llm/callLLM";
import { buildGapAnalysisPrompt } from "@/lib/prompts/gap-analysis";
import { GapReportSchema } from "@/lib/schemas";
import type {
  ResumeProfile,
  JobDescriptionProfile,
  TailoredResume,
  GapReport,
} from "@/lib/schemas";

/**
 * Analyses the gaps between the tailored resume and the job description
 * using the Groq LLM.
 */
export async function analyseGapsLLM(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  tailored: TailoredResume
): Promise<GapReport> {
  const prompt = buildGapAnalysisPrompt(resume, jd, tailored);
  const raw = await callLLM(prompt, GapReportSchema);

  // Sort gaps: high → medium → low
  const sorted = [...raw.gaps].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.importance] - order[b.importance];
  });

  // Re-parse through schema to apply all Zod transforms (catch, null→undefined)
  return GapReportSchema.parse({
    gaps: sorted,
    totalGapCount: sorted.length,
    highPriorityCount: sorted.filter((g) => g.importance === "high").length,
  });
}
