import type { JobDescriptionProfile } from "@/lib/schemas";

const COMMON_RULES = `
NEVER invent experience, employers, degrees, certifications, or metrics.
ONLY use evidence from the provided text.
Mark uncertain extractions with empty arrays rather than guessing.
Output strict JSON. No markdown wrapping, no code fences.
Keep all text concise and faithful to the source.
`.trim();

/**
 * Builds the prompt for extracting structured data from a raw job description.
 */
export function buildJDExtractionPrompt(rawJD: string): {
  system: string;
  user: string;
} {
  const exampleShape: Partial<JobDescriptionProfile> = {
    jobTitle: "Senior Data Engineer",
    company: "Acme Corp",
    requiredSkills: ["Python", "Apache Spark", "SQL"],
    preferredSkills: ["dbt", "Airflow"],
    responsibilities: [
      "Design and build scalable data pipelines",
      "Mentor junior engineers",
    ],
    qualifications: ["5+ years of data engineering experience"],
    tools: ["Spark", "Kafka", "dbt"],
    keywords: ["real-time", "streaming", "ETL", "scalable"],
    seniorityLevel: "senior",
    domainSignals: ["fintech", "large-scale data"],
    softSkills: ["leadership", "communication"],
  };

  const system = `You are an expert technical recruiter parsing job descriptions into structured JSON.
${COMMON_RULES}

Separate required skills (explicitly stated as required/must-have) from preferred/nice-to-have skills.
Extract all mentioned tools, technologies, and frameworks into the "tools" array.
Extract key domain signals (industry, scale hints) into "domainSignals".
seniorityLevel must be one of: intern, junior, mid, senior, staff, principal, executive — or omit if unclear.

Return JSON matching this shape exactly:
${JSON.stringify(exampleShape, null, 2)}`;

  const user = `Parse the following job description into structured JSON:

---
${rawJD}
---`;

  return { system, user };
}
