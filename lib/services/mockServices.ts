import { v4 as uuidv4 } from "uuid";
import type {
  ResumeProfile,
  JobDescriptionProfile,
  MatchScore,
  TailoredResume,
  GapReport,
} from "@/lib/schemas";

// ─── Helper: artificial delay (EC-1.3.2) ─────────────────────────────────────
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ─── Mock: ResumeProfile ──────────────────────────────────────────────────────
export async function parseResume(_rawText: string): Promise<ResumeProfile> {
  await delay(800);
  return {
    contact: {
      name: "Alex Rivera",
      email: "alex.rivera@email.com",
      phone: "+1 (555) 012-3456",
      location: "San Francisco, CA",
      linkedin: "https://linkedin.com/in/alexrivera",
      github: "https://github.com/alexrivera",
    },
    summary:
      "Data engineer with 4 years of experience building robust ETL pipelines and cloud data platforms. Proficient in Python, SQL, and cloud services.",
    skills: ["Python", "SQL", "AWS", "Spark", "Airflow", "PostgreSQL", "Docker", "dbt"],
    experience: [
      {
        company: "DataCorp Inc.",
        title: "Data Engineer",
        startDate: "2021-06",
        endDate: "Present",
        bullets: [
          {
            id: uuidv4(),
            text: "Built ETL pipelines that processed 5M+ daily records using Python and Apache Spark.",
          },
          {
            id: uuidv4(),
            text: "Worked with the data team to migrate on-premise databases to AWS Redshift.",
          },
          {
            id: uuidv4(),
            text: "Assisted in setting up Airflow DAGs for workflow orchestration across 12 pipelines.",
          },
          {
            id: uuidv4(),
            text: "Maintained data quality checks using dbt models and wrote unit tests.",
          },
        ],
      },
      {
        company: "StartupXYZ",
        title: "Junior Data Analyst",
        startDate: "2019-07",
        endDate: "2021-05",
        bullets: [
          {
            id: uuidv4(),
            text: "Created SQL queries and dashboards in Metabase to support business decisions.",
          },
          {
            id: uuidv4(),
            text: "Helped automate weekly reporting using Python scripts, saving 5 hours/week.",
          },
        ],
      },
    ],
    projects: [
      {
        name: "Open Source Data Pipeline",
        description: "A lightweight ETL framework built with Python.",
        bullets: ["Built modular pipeline stages", "Used pytest for 80% test coverage"],
        technologies: ["Python", "PostgreSQL", "Docker"],
      },
    ],
    education: [
      {
        institution: "University of California, Berkeley",
        degree: "Bachelor of Science",
        field: "Computer Science",
        graduationDate: "2019-05",
      },
    ],
    certifications: ["AWS Certified Data Analytics – Specialty"],
  };
}

// ─── Mock: JobDescriptionProfile ─────────────────────────────────────────────
export async function parseJD(_rawText: string): Promise<JobDescriptionProfile> {
  await delay(800);
  return {
    jobTitle: "Senior Data Engineer",
    company: "Acme Analytics",
    requiredSkills: ["Python", "Apache Spark", "SQL", "Kafka", "AWS"],
    preferredSkills: ["dbt", "Airflow", "Kubernetes", "Terraform"],
    responsibilities: [
      "Design and build scalable real-time and batch data pipelines",
      "Lead architecture decisions for the data platform",
      "Mentor junior engineers on best practices",
      "Optimise existing pipelines for cost and performance",
    ],
    qualifications: [
      "5+ years of data engineering experience",
      "Expert-level Python and Spark knowledge",
      "Experience with streaming systems such as Kafka or Kinesis",
    ],
    tools: ["Kafka", "Spark", "dbt", "Airflow", "Kubernetes", "Terraform", "AWS"],
    keywords: [
      "real-time", "streaming", "data platform", "scalable", "architecture",
      "batch", "pipeline", "ETL", "orchestration",
    ],
    seniorityLevel: "senior",
    domainSignals: ["fintech", "large-scale data", "event-driven architecture"],
    softSkills: ["leadership", "communication", "mentoring"],
  };
}

// ─── Mock: MatchScore (before) ────────────────────────────────────────────────
export async function scoreBefore(
  _resume: ResumeProfile,
  _jd: JobDescriptionProfile
): Promise<MatchScore> {
  await delay(600);
  return {
    overallScore: 52,
    skillCoverageScore: 48,
    responsibilityAlignmentScore: 62,
    keywordScore: 55,
    seniorityScore: 40,
    criticalMissingRequirements: ["Apache Kafka", "Kubernetes", "5+ years experience"],
    explanation:
      "The resume demonstrates solid Python and SQL skills and relevant ETL experience. However, it lacks streaming/Kafka experience explicitly, has no Kubernetes or Terraform exposure, and the experience level (4 years) is below the 5+ years required. Seniority signals such as leading architecture or mentoring are absent.",
    scoredAt: "before",
  };
}

// ─── Mock: MatchScore (after) ─────────────────────────────────────────────────
export async function scoreAfter(
  _resume: ResumeProfile,
  _jd: JobDescriptionProfile
): Promise<MatchScore> {
  await delay(600);
  return {
    overallScore: 74,
    skillCoverageScore: 72,
    responsibilityAlignmentScore: 80,
    keywordScore: 78,
    seniorityScore: 58,
    criticalMissingRequirements: ["Apache Kafka", "Kubernetes"],
    explanation:
      "After tailoring, the resume better reflects platform-scale thinking, real-time pipeline experience using Spark Streaming, and mentoring language. Python and Spark alignment improved significantly. Kafka and Kubernetes remain gaps that cannot be added without fabrication.",
    scoredAt: "after",
  };
}

// ─── Mock: TailoredResume (exercises ALL bullet states) ──────────────────────
export async function tailorResume(
  resume: ResumeProfile,
  _jd: JobDescriptionProfile
): Promise<TailoredResume> {
  await delay(1200);

  const exp0 = resume.experience[0];
  const exp1 = resume.experience[1];

  return {
    tailoredSummary:
      "Senior data engineer with 4 years of experience architecting scalable ETL and real-time data platforms on AWS. Proficient in Python, Spark, and SQL with a track record of building reliable, high-throughput pipelines.",
    tailoredSkills: [
      "Python", "Apache Spark", "SQL", "AWS", "Airflow", "dbt",
      "PostgreSQL", "Docker", "Real-time Pipelines",
    ],
    tailoredExperience: [
      {
        company: exp0.company,
        title: exp0.title,
        startDate: exp0.startDate,
        endDate: exp0.endDate,
        bullets: [
          {
            // HIGH confidence — clean rewrite
            bulletId: exp0.bullets[0].id,
            original: exp0.bullets[0].text,
            tailored:
              "Engineered scalable batch and Spark-based pipelines processing 5M+ daily records, improving throughput by 40%.",
            changeReason:
              "Introduced 'scalable' and 'Spark-based' to match JD keywords; preserved the 5M metric.",
            keywordsAddressed: ["scalable", "Apache Spark", "pipeline"],
            confidence: "high",
            unchanged: false,
          },
          {
            // MEDIUM confidence — moderate rewrite
            bulletId: exp0.bullets[1].id,
            original: exp0.bullets[1].text,
            tailored:
              "Led cloud migration of on-premise databases to AWS Redshift, enabling real-time query performance for analytics teams.",
            changeReason:
              "Changed 'Worked with' to 'Led' to reflect ownership; added 'real-time' to align with JD.",
            keywordsAddressed: ["real-time", "AWS", "data platform"],
            confidence: "medium",
            riskFlag:
              "Original says 'Worked with the data team' — 'Led' may overstate individual ownership.",
            unchanged: false,
          },
          {
            // LOW confidence + riskFlag — EC-1.3.1: exercises warning state
            bulletId: exp0.bullets[2].id,
            original: exp0.bullets[2].text,
            tailored:
              "Architected and owned Airflow orchestration framework across 12 mission-critical pipelines.",
            changeReason:
              "Elevated verb to 'Architected'; added 'mission-critical' for JD impact language.",
            keywordsAddressed: ["orchestration", "pipeline"],
            confidence: "low",
            riskFlag:
              "Original says 'Assisted in setting up' — rewrite significantly overstates the level of ownership. Review before including.",
            unchanged: false,
          },
          {
            // UNCHANGED — EC-1.3.1: exercises the unchanged dash state
            bulletId: exp0.bullets[3].id,
            original: exp0.bullets[3].text,
            tailored: exp0.bullets[3].text,
            changeReason: "Bullet already aligns well with JD requirements.",
            keywordsAddressed: ["dbt"],
            confidence: "high",
            unchanged: true,
          },
        ],
      },
      {
        company: exp1.company,
        title: exp1.title,
        startDate: exp1.startDate,
        endDate: exp1.endDate,
        bullets: [
          {
            bulletId: exp1.bullets[0].id,
            original: exp1.bullets[0].text,
            tailored:
              "Built SQL-based analytics pipelines and self-service dashboards to support data-driven business decisions.",
            changeReason:
              "Reframed as pipeline work; added 'data-driven' language matching JD.",
            keywordsAddressed: ["SQL", "pipeline", "data platform"],
            confidence: "high",
            unchanged: false,
          },
          {
            bulletId: exp1.bullets[1].id,
            original: exp1.bullets[1].text,
            tailored: exp1.bullets[1].text,
            changeReason: "Bullet is strong as-is; quantified impact already present.",
            keywordsAddressed: ["Python"],
            confidence: "high",
            unchanged: true,
          },
        ],
      },
    ],
    tailoredProjects: resume.projects,
  };
}

// ─── Mock: GapReport ──────────────────────────────────────────────────────────
export async function analyseGaps(
  _resume: ResumeProfile,
  _jd: JobDescriptionProfile
): Promise<GapReport> {
  await delay(600);
  return {
    gaps: [
      {
        name: "Apache Kafka / Event Streaming",
        importance: "high",
        jdEvidence: "Experience with streaming systems such as Kafka or Kinesis",
        resumeEvidence: undefined,
        suggestedAction: "add_if_true",
        canSafelyAdd: false,
      },
      {
        name: "Kubernetes",
        importance: "high",
        jdEvidence: "Tools: Kubernetes listed as a preferred tool",
        resumeEvidence: undefined,
        suggestedAction: "add_if_true",
        canSafelyAdd: false,
      },
      {
        name: "5+ Years Experience",
        importance: "medium",
        jdEvidence: "5+ years of data engineering experience required",
        resumeEvidence: "Resume shows ~4 years (2021–Present + 2019–2021)",
        suggestedAction: "address_in_interview",
        canSafelyAdd: false,
      },
      {
        name: "Terraform",
        importance: "low",
        jdEvidence: "Terraform listed as preferred tool",
        resumeEvidence: undefined,
        suggestedAction: "mention_in_skills",
        canSafelyAdd: false,
      },
    ],
    totalGapCount: 4,
    highPriorityCount: 2,
  };
}

// ─── Mock: PDF Generator stub ─────────────────────────────────────────────────
export async function generatePDF(
  _type: "tailored" | "comparison" | "both"
): Promise<Blob> {
  await delay(400);
  // Phase 3 will implement real PDF generation
  return new Blob(["PDF placeholder"], { type: "application/pdf" });
}
