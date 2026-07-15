import type {
  ResumeProfile,
  JobDescriptionProfile,
  TailoredResume,
} from "@/lib/schemas";

const COMMON_RULES = `
NEVER invent skills, experience, or qualifications not present in the original resume.
ONLY use evidence already established in the tailored experience bullets.
Output strict JSON. No markdown wrapping.
`.trim();

const ASSEMBLY_SHAPE_EXAMPLE = {
  tailoredSummary:
    "Senior data engineer with 4 years architecting scalable ETL and real-time data platforms on AWS. Expert in Python, Spark, and SQL; strong track record delivering high-throughput pipelines.",
  tailoredSkills: [
    "Python",
    "Apache Spark",
    "SQL",
    "AWS",
    "Airflow",
    "dbt",
    "PostgreSQL",
    "Docker",
    "Real-time Pipelines",
  ],
};

export function buildFinalAssemblyPrompt(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  tailoredExperience: TailoredResume["tailoredExperience"]
): { system: string; user: string } {
  const allTailoredBullets = tailoredExperience
    .flatMap((e) => e.bullets.map((b) => b.tailored))
    .join(" ");

  const system = `You are an expert resume writer crafting a polished professional summary and skills section.
${COMMON_RULES}

Rules:
- tailoredSummary: 1–2 sentences max. Lead with role + years of experience. Include 2–3 of the most relevant skills from JD. End with a concrete achievement signal.
- tailoredSkills: reorder the candidate's existing skills to front-load JD-required skills. Add new skills ONLY if clearly evidenced in the tailored bullets. Remove generic filler skills.
- Keep summary under 40 words.

Return JSON matching this shape:
${JSON.stringify(ASSEMBLY_SHAPE_EXAMPLE, null, 2)}`;

  const user = `Write a polished summary and skills list for this candidate applying to the following role.

JOB DESCRIPTION:
Role: ${jd.jobTitle}${jd.company ? ` at ${jd.company}` : ""}
Required skills: ${jd.requiredSkills.join(", ")}
Key responsibilities: ${jd.responsibilities.slice(0, 3).join("; ")}

ORIGINAL RESUME SUMMARY:
${resume.summary ?? "(none)"}

ORIGINAL SKILLS:
${resume.skills.join(", ")}

TAILORED BULLET CONTEXT (already written):
${allTailoredBullets.slice(0, 1500)}`;

  return { system, user };
}
