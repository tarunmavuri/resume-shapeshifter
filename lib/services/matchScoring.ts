import { callLLM } from "@/lib/llm/callLLM";
import { buildMatchScoringPrompt } from "@/lib/prompts/match-scoring";
import { MatchScoreSchema } from "@/lib/schemas";
import type { ResumeProfile, JobDescriptionProfile, MatchScore } from "@/lib/schemas";

/**
 * Scores a resume against a job description using the Groq LLM.
 * @param phase "before" for the initial score, "after" for the post-tailoring score.
 */
export async function scoreResumeLLM(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  phase: "before" | "after"
): Promise<MatchScore> {
  const prompt = buildMatchScoringPrompt(resume, jd, phase);
  return callLLM(prompt, MatchScoreSchema);
}
