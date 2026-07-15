import type { ResumeProfile, JobDescriptionProfile } from "@/lib/schemas";

const COMMON_RULES = `
NEVER invent experience or skills not present in the resume.
Your explanation MUST cite specific evidence from BOTH documents.
Scores must be integers between 0 and 100.
Output strict JSON. No markdown wrapping.
`.trim();

/**
 * Pre-computes a simple keyword overlap hint to inject into the prompt.
 * This gives the LLM a factual signal to reason from.
 */
function computeKeywordHint(
  resume: ResumeProfile,
  jd: JobDescriptionProfile
): string {
  const resumeText = [
    resume.skills.join(" "),
    resume.experience
      .flatMap((e) => e.bullets.map((b) => b.text))
      .join(" "),
  ]
    .join(" ")
    .toLowerCase();

  const requiredFound = jd.requiredSkills.filter((s) =>
    resumeText.includes(s.toLowerCase())
  );
  const preferredFound = jd.preferredSkills.filter((s) =>
    resumeText.includes(s.toLowerCase())
  );
  const keywordsFound = jd.keywords.filter((k) =>
    resumeText.includes(k.toLowerCase())
  );

  return [
    `Required skills found (${requiredFound.length}/${jd.requiredSkills.length}): ${requiredFound.join(", ") || "none"}`,
    `Preferred skills found (${preferredFound.length}/${jd.preferredSkills.length}): ${preferredFound.join(", ") || "none"}`,
    `Keywords found (${keywordsFound.length}/${jd.keywords.length}): ${keywordsFound.join(", ") || "none"}`,
  ].join("\n");
}

const SCORING_RUBRIC = `
Scoring rubric (weights):
- skillCoverageScore (35%): Required + preferred skill overlap
- responsibilityAlignmentScore (25%): How well experience matches listed responsibilities
- keywordScore (20%): Presence of JD keywords in experience bullets
- seniorityScore (10%): Years of experience + leadership/ownership signals vs JD seniority level
- overallScore: weighted average of the above

The explanation field must name specific skills/responsibilities/keywords present or missing.
`.trim();

const SCORE_SHAPE_EXAMPLE = {
  overallScore: 52,
  skillCoverageScore: 48,
  responsibilityAlignmentScore: 62,
  keywordScore: 55,
  seniorityScore: 40,
  criticalMissingRequirements: ["Apache Kafka", "Kubernetes"],
  explanation:
    "The resume shows strong Python and SQL skills matching 3/5 required skills. However, Kafka and Kubernetes are absent. Seniority signals (4 years, no mentoring language) fall below the 5+ year senior requirement.",
  scoredAt: "before",
};

export function buildMatchScoringPrompt(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  phase: "before" | "after"
): { system: string; user: string } {
  const hint = computeKeywordHint(resume, jd);

  const system = `You are an expert technical recruiter scoring how well a resume matches a job description.
${COMMON_RULES}

${SCORING_RUBRIC}

Pre-computed overlap hints (use as factual signals, not final scores):
${hint}

Return JSON matching this shape:
${JSON.stringify({ ...SCORE_SHAPE_EXAMPLE, scoredAt: phase }, null, 2)}`;

  const user = `Score this resume against the job description.

RESUME:
${JSON.stringify(resume, null, 2)}

JOB DESCRIPTION:
${JSON.stringify(jd, null, 2)}`;

  return { system, user };
}
