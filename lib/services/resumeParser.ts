import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { callLLM } from "@/lib/llm/callLLM";
import { buildResumeParserPrompt } from "@/lib/prompts/resume-parser";
import { ResumeProfileSchema, ExperienceBulletSchema } from "@/lib/schemas";
import type { ResumeProfile } from "@/lib/schemas";

/**
 * A lenient version of ResumeProfileSchema where the bullet `id` field
 * only needs to be a non-empty string (the LLM returns placeholder strings
 * like "BULLET_0_0" which we replace with real UUIDs server-side).
 */
const RawResumeProfileSchema = ResumeProfileSchema.extend({
  experience: z.array(
    z.object({
      company: z.string(),
      title: z.string(),
      startDate: z.string(),
      endDate: z.string(),
      bullets: z.array(
        ExperienceBulletSchema.extend({
          id: z.string().min(1), // Accept placeholder IDs from LLM
        })
      ),
    })
  ),
});

/**
 * Parses raw resume text into a structured ResumeProfile using the Groq LLM.
 * Assigns stable UUIDs to all ExperienceBullet items after parsing.
 */
export async function parseResumeLLM(rawText: string): Promise<ResumeProfile> {
  const prompt = buildResumeParserPrompt(rawText);

  // Use lenient schema — LLM returns placeholder IDs like "BULLET_0_0"
  const raw = await callLLM(prompt, RawResumeProfileSchema);

  // Assign real UUIDs to all bullets, then validate against the strict schema
  const withIds = ResumeProfileSchema.parse({
    ...raw,
    experience: raw.experience.map((exp) => ({
      ...exp,
      bullets: exp.bullets.map((b) => ({
        ...b,
        id: uuidv4(),
      })),
    })),
  });

  return withIds;
}

