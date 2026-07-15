import type { JobDescriptionProfile } from "@/lib/schemas";

const COMMON_RULES = `
NEVER invent experience, metrics, employers, certifications, or technologies not present in the original bullet.
ONLY use evidence from the provided original bullets.
Mark uncertain suggestions with confidence: "low" and include a riskFlag explaining the concern.
Set unchanged: true ONLY for bullets that genuinely need no change.
Output strict JSON. No markdown wrapping, no code fences.
Keep rewritten bullets under 25 words. Avoid keyword stuffing.
`.trim();

const BULLET_SHAPE_EXAMPLE = {
  bullets: [
    {
      bulletId: "550e8400-e29b-41d4-a716-446655440000",
      original: "Worked with the data team to migrate databases to AWS Redshift.",
      tailored: "Led cloud migration of on-premise databases to AWS Redshift, enabling analytics at scale.",
      changeReason: "Changed 'Worked with' to 'Led' to reflect ownership; added 'at scale' for JD alignment.",
      keywordsAddressed: ["AWS", "data platform", "real-time"],
      confidence: "medium",
      riskFlag: "Original says 'Worked with the data team' — 'Led' may overstate individual ownership.",
      unchanged: false,
    },
    {
      bulletId: "660e8400-e29b-41d4-a716-446655440001",
      original: "Maintained data quality checks using dbt models.",
      tailored: "Maintained data quality checks using dbt models.",
      changeReason: "Bullet already aligns with JD dbt requirements.",
      keywordsAddressed: ["dbt"],
      confidence: "high",
      riskFlag: null,
      unchanged: true,
    },
  ],
};

export function buildBulletRewriterPrompt(
  bullets: Array<{ bulletId: string; text: string }>,
  jd: JobDescriptionProfile
): { system: string; user: string } {
  const system = `You are an expert technical resume writer rewriting resume bullets to better match a job description.
${COMMON_RULES}

Rules for each bullet:
1. ONLY use words, technologies, and metrics already in the original bullet — do not fabricate.
2. Prefer action verbs that match the scope of the original (e.g. don't upgrade "assisted" to "led" without a riskFlag).
3. Incorporate relevant JD keywords naturally — never stuff them if they don't fit.
4. If a bullet already aligns well, set unchanged: true and do not rephrase.
5. riskFlag must be a non-empty string only if the rewrite could be seen as an overstatement.

Required skills to address where possible: ${jd.requiredSkills.join(", ")}
Preferred skills: ${jd.preferredSkills.join(", ")}
Key JD keywords: ${jd.keywords.join(", ")}

Return a JSON object with a "bullets" array matching this shape:
${JSON.stringify(BULLET_SHAPE_EXAMPLE, null, 2)}`;

  const bulletsText = bullets
    .map((b) => `  - bulletId: ${b.bulletId}\n    text: ${b.text}`)
    .join("\n");

  const user = `Rewrite the following resume bullets to better match the job description.

JOB DESCRIPTION SUMMARY:
Role: ${jd.jobTitle}${jd.company ? ` at ${jd.company}` : ""}
Responsibilities: ${jd.responsibilities.slice(0, 3).join("; ")}

BULLETS TO REWRITE:
${bulletsText}`;

  return { system, user };
}
