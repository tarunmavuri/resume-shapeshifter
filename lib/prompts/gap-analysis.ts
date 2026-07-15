import type { ResumeProfile, JobDescriptionProfile, TailoredResume } from "@/lib/schemas";

const COMMON_RULES = `
NEVER suggest adding experience that is not evidenced in the original resume.
Set canSafelyAdd: false for anything not explicitly demonstrated in the resume.
Output strict JSON. No markdown wrapping.
`.trim();

const GAP_SHAPE_EXAMPLE = {
  gaps: [
    {
      name: "Apache Kafka / Event Streaming",
      importance: "high",
      jdEvidence: "Experience with streaming systems such as Kafka or Kinesis",
      resumeEvidence: null,
      suggestedAction: "add_if_true",
      canSafelyAdd: false,
    },
    {
      name: "Terraform",
      importance: "low",
      jdEvidence: "Terraform listed as preferred tool",
      resumeEvidence: null,
      suggestedAction: "mention_in_skills",
      canSafelyAdd: false,
    },
  ],
  totalGapCount: 2,
  highPriorityCount: 1,
};

export function buildGapAnalysisPrompt(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  tailored: TailoredResume
): { system: string; user: string } {
  const system = `You are an expert career coach identifying gaps between a tailored resume and a job description.
${COMMON_RULES}

For each gap:
- importance: "high" for required skills/experiences explicitly listed as must-haves; "medium" for strong preferences; "low" for nice-to-haves.
- jdEvidence: quote the relevant part of the JD that requires this.
- resumeEvidence: if partially present in the resume, describe it; otherwise null.
- suggestedAction must be one of:
    "add_if_true" — candidate might have this but didn't mention it
    "leave_out" — do not add, would be fabrication
    "mention_in_skills" — can list as familiar if briefly encountered
    "add_project_bullet" — could add a project that demonstrates this
    "address_in_interview" — structural gap, prepare verbally
- canSafelyAdd: true only if the resume clearly shows partial evidence.

Set totalGapCount and highPriorityCount to match your gaps array.

Return JSON matching this shape:
${JSON.stringify(GAP_SHAPE_EXAMPLE, null, 2)}`;

  const user = `Identify the remaining gaps between this tailored resume and the job description.

JOB DESCRIPTION:
${JSON.stringify(jd, null, 2)}

TAILORED RESUME (skills and experience already incorporated):
Skills: ${tailored.tailoredSkills.join(", ")}
Summary: ${tailored.tailoredSummary ?? "(none)"}

ORIGINAL RESUME PROFILE:
${JSON.stringify(resume, null, 2)}`;

  return { system, user };
}
