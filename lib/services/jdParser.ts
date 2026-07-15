import { callLLM } from "@/lib/llm/callLLM";
import { buildJDExtractionPrompt } from "@/lib/prompts/jd-extraction";
import { JobDescriptionProfileSchema } from "@/lib/schemas";
import type { JobDescriptionProfile } from "@/lib/schemas";

/**
 * Parses a raw job description into a structured JobDescriptionProfile
 * using the Groq LLM.
 */
export async function parseJDLLM(rawText: string): Promise<JobDescriptionProfile> {
  const prompt = buildJDExtractionPrompt(rawText);
  const raw = await callLLM(prompt, JobDescriptionProfileSchema);
  // Re-parse to apply all null→undefined Zod transforms
  return JobDescriptionProfileSchema.parse(raw);
}
