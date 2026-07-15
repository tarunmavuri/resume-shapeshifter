const COMMON_RULES = `
NEVER invent experience, employers, degrees, certifications, or metrics.
ONLY use evidence from the provided resume text.
Preserve original bullet text verbatim — do not paraphrase during parsing.
Output strict JSON. No markdown wrapping, no code fences.
`.trim();

const RESUME_SHAPE_EXAMPLE = {
  contact: {
    name: "Alex Rivera",
    email: "alex@email.com",
    phone: "+1 (555) 000-0000",
    location: "San Francisco, CA",
    linkedin: "https://linkedin.com/in/alex",
    github: "https://github.com/alex",
  },
  summary: "Data engineer with 4 years of experience...",
  skills: ["Python", "SQL", "AWS"],
  experience: [
    {
      company: "DataCorp Inc.",
      title: "Data Engineer",
      startDate: "2021-06",
      endDate: "Present",
      bullets: [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          text: "Built ETL pipelines processing 5M+ daily records.",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Open Source ETL Framework",
      description: "Lightweight pipeline tool built with Python.",
      bullets: ["Modular pipeline stages", "80% test coverage"],
      technologies: ["Python", "PostgreSQL"],
    },
  ],
  education: [
    {
      institution: "UC Berkeley",
      degree: "Bachelor of Science",
      field: "Computer Science",
      graduationDate: "2019-05",
    },
  ],
  certifications: ["AWS Certified Data Analytics – Specialty"],
};

/**
 * Builds the prompt for parsing a raw resume into structured JSON.
 * UUIDs for bullet IDs will be assigned server-side after parsing.
 */
export function buildResumeParserPrompt(rawResume: string): {
  system: string;
  user: string;
} {
  const system = `You are an expert resume parser converting raw resume text into structured JSON.
${COMMON_RULES}

Important rules:
- Copy bullet text EXACTLY as written — do not improve, rephrase, or condense.
- For bullet "id" fields, output a placeholder string like "BULLET_0_0", "BULLET_0_1", etc. (they will be replaced server-side).
- Extract all skills listed in a skills/technologies section, plus skills clearly demonstrated in experience.
- If a field is not present in the resume, use null or an empty array as appropriate.
- dates should be in YYYY-MM format when possible, or "Present" for current roles.

Return JSON matching this shape exactly:
${JSON.stringify(RESUME_SHAPE_EXAMPLE, null, 2)}`;

  const user = `Parse the following resume into structured JSON:

---
${rawResume}
---`;

  return { system, user };
}
