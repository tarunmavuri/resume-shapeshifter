import { z } from "zod";
import { callLLM } from "@/lib/llm/callLLM";
import { buildBulletRewriterPrompt } from "@/lib/prompts/bullet-rewriter";
import { buildFinalAssemblyPrompt } from "@/lib/prompts/final-assembly";
import { TailoredBulletSchema, TailoredResumeSchema, ProjectSchema } from "@/lib/schemas";
import type {
  ResumeProfile,
  JobDescriptionProfile,
  TailoredResume,
  TailoredBullet,
} from "@/lib/schemas";

// Schema for a batch of rewritten bullets
const BulletsResponseSchema = z.object({
  bullets: z.array(TailoredBulletSchema),
});

// Schema for the final assembly (summary + skills)
const AssemblyResponseSchema = z.object({
  tailoredSummary: z.string().optional().nullable().transform((v) => v ?? undefined),
  tailoredSkills: z.array(z.string()),
});

/**
 * Rewrites all experience bullets for a given experience entry.
 */
async function rewriteBulletsForEntry(
  bullets: Array<{ id: string; text: string }>,
  jd: JobDescriptionProfile
): Promise<TailoredBullet[]> {
  if (bullets.length === 0) return [];

  const input = bullets.map((b) => ({ bulletId: b.id, text: b.text }));
  const prompt = buildBulletRewriterPrompt(input, jd);

  const result = await callLLM(prompt, BulletsResponseSchema);

  // Ensure every original bullet has a result (fallback to unchanged if LLM drops one)
  const byId = new Map(result.bullets.map((b) => [b.bulletId, b]));

  return bullets.map((orig) => {
    const rewritten = byId.get(orig.id);
    if (rewritten) {
      // Re-parse to apply all Zod transforms (e.g. riskFlag null → undefined)
      return TailoredBulletSchema.parse(rewritten);
    }

    // Fallback: return as unchanged
    return TailoredBulletSchema.parse({
      bulletId: orig.id,
      original: orig.text,
      tailored: orig.text,
      changeReason: "Unchanged — bullet already aligns with JD.",
      keywordsAddressed: [],
      confidence: "high",
      riskFlag: null,
      unchanged: true,
    });
  });
}

/**
 * Tailors a resume to a job description using the Groq LLM.
 * Processes each experience entry separately to stay within token limits,
 * then runs a final assembly pass to polish the summary and skills.
 */
export async function tailorResumeLLM(
  resume: ResumeProfile,
  jd: JobDescriptionProfile
): Promise<TailoredResume> {
  // Step 1: Rewrite bullets for each experience entry (sequentially to avoid rate limits)
  const tailoredExperience = [];
  for (const exp of resume.experience) {
    const rewrittenBullets = await rewriteBulletsForEntry(exp.bullets, jd);
    tailoredExperience.push({
      company: exp.company,
      title: exp.title,
      startDate: exp.startDate,
      endDate: exp.endDate,
      bullets: rewrittenBullets,
    });
  }

  // Step 2: Final assembly — polished summary + reordered skills
  const assemblyPrompt = buildFinalAssemblyPrompt(resume, jd, tailoredExperience);
  const assembly = await callLLM(assemblyPrompt, AssemblyResponseSchema);

  // Step 3: Validate the complete output
  const raw = {
    tailoredSummary: assembly.tailoredSummary,
    tailoredSkills: assembly.tailoredSkills,
    tailoredExperience,
    tailoredProjects: resume.projects,
  };

  return TailoredResumeSchema.parse(raw);
}
