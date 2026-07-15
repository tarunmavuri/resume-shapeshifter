import { z } from "zod";

// ─── Contact ─────────────────────────────────────────────────────────────────

export const ContactSchema = z.object({
  name: z.string(),
  email: z.string().email().optional().nullable().transform((v) => v ?? undefined),
  phone: z.string().optional().nullable().transform((v) => v ?? undefined),
  location: z.string().optional().nullable().transform((v) => v ?? undefined),
  linkedin: z.string().optional().nullable().transform((v) => v ?? undefined),
  github: z.string().optional().nullable().transform((v) => v ?? undefined),
  website: z.string().optional().nullable().transform((v) => v ?? undefined),
});

// ─── Resume ───────────────────────────────────────────────────────────────────

export const ExperienceBulletSchema = z.object({
  id: z.string().uuid(),
  text: z.string(),
});

export const ExperienceSchema = z.object({
  company: z.string(),
  title: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  bullets: z.array(ExperienceBulletSchema),
});

export const ProjectSchema = z.object({
  name: z.string(),
  description: z.string(),
  bullets: z.array(z.string()),
  technologies: z.array(z.string()),
});

export const EducationSchema = z.object({
  institution: z.string(),
  degree: z.string(),
  field: z.string().optional().nullable().transform((v) => v ?? undefined),
  graduationDate: z.string().optional().nullable().transform((v) => v ?? undefined),
});

export const ResumeProfileSchema = z.object({
  contact: ContactSchema,
  summary: z.string().optional().nullable().transform((v) => v ?? undefined),
  skills: z.array(z.string()),
  experience: z.array(ExperienceSchema),
  projects: z.array(ProjectSchema),
  education: z.array(EducationSchema),
  certifications: z.array(z.string()),
});

// ─── Job Description ─────────────────────────────────────────────────────────

export const SeniorityLevelSchema = z
  .enum(["intern", "junior", "mid", "senior", "staff", "principal", "executive"])
  .optional()
  .catch(undefined);

export const JobDescriptionProfileSchema = z.object({
  jobTitle: z.string(),
  company: z.string().optional().nullable().transform((v) => v ?? undefined),
  requiredSkills: z.array(z.string()),
  preferredSkills: z.array(z.string()),
  responsibilities: z.array(z.string()),
  qualifications: z.array(z.string()),
  tools: z.array(z.string()),
  keywords: z.array(z.string()),
  seniorityLevel: SeniorityLevelSchema,
  domainSignals: z.array(z.string()),
  softSkills: z.array(z.string()),
});

// ─── Match Score ──────────────────────────────────────────────────────────────

export const MatchScoreSchema = z.object({
  overallScore: z.number().min(0).max(100),
  skillCoverageScore: z.number().min(0).max(100),
  responsibilityAlignmentScore: z.number().min(0).max(100),
  keywordScore: z.number().min(0).max(100),
  seniorityScore: z.number().min(0).max(100),
  criticalMissingRequirements: z.array(z.string()),
  explanation: z.string(),
  scoredAt: z.enum(["before", "after"]),
});

// ─── Tailored Resume ─────────────────────────────────────────────────────────

export const ConfidenceLevelSchema = z.enum(["high", "medium", "low", "manual"]);

export const TailoredBulletSchema = z.object({
  bulletId: z.string().uuid(),
  original: z.string(),
  tailored: z.string(),
  changeReason: z.string(),
  keywordsAddressed: z.array(z.string()),
  confidence: ConfidenceLevelSchema,
  // EC-1.2 / EC-4.1.2: normalise empty string → undefined
  riskFlag: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v && v.trim().length > 0 ? v : undefined)),
  unchanged: z.boolean(),
});

export const TailoredExperienceSchema = z.object({
  company: z.string(),
  title: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  bullets: z.array(TailoredBulletSchema),
});

export const TailoredResumeSchema = z.object({
  tailoredSummary: z.string().optional().nullable().transform((v) => v ?? undefined),
  tailoredSkills: z.array(z.string()),
  tailoredExperience: z.array(TailoredExperienceSchema),
  tailoredProjects: z.array(ProjectSchema),
});

// ─── Gap Analysis ─────────────────────────────────────────────────────────────

export const GapImportanceSchema = z.enum(["high", "medium", "low"]);

export const SuggestedActionSchema = z
  .enum([
    "add_if_true",
    "leave_out",
    "mention_in_skills",
    "add_project_bullet",
    "address_in_interview",
  ])
  // EC-4.5.1: unknown values fall back to a safe default
  .catch("address_in_interview");

export const ResumeGapSchema = z.object({
  name: z.string(),
  importance: GapImportanceSchema,
  jdEvidence: z.string(),
  resumeEvidence: z.string().optional().nullable().transform((v) => v ?? undefined),
  suggestedAction: SuggestedActionSchema,
  canSafelyAdd: z.boolean(),
});

export const GapReportSchema = z.object({
  gaps: z.array(ResumeGapSchema),
  totalGapCount: z.number(),
  highPriorityCount: z.number(),
});

// ─── Tailoring Run (Session Entity) ──────────────────────────────────────────

export const TailoringRunSchema = z.object({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  resumeProfile: ResumeProfileSchema,
  jdProfile: JobDescriptionProfileSchema,
  beforeScore: MatchScoreSchema,
  tailoredResume: TailoredResumeSchema,
  afterScore: MatchScoreSchema,
  gapReport: GapReportSchema,
  exportedPdfUrl: z.string().url().optional().nullable().transform((v) => v ?? undefined),
  warningsAcknowledged: z.boolean().default(false),
});

// ─── TypeScript types (inferred from schemas) ─────────────────────────────────

export type Contact = z.infer<typeof ContactSchema>;
export type ExperienceBullet = z.infer<typeof ExperienceBulletSchema>;
export type Experience = z.infer<typeof ExperienceSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;
export type JobDescriptionProfile = z.infer<typeof JobDescriptionProfileSchema>;
export type MatchScore = z.infer<typeof MatchScoreSchema>;
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;
export type TailoredBullet = z.infer<typeof TailoredBulletSchema>;
export type TailoredExperience = z.infer<typeof TailoredExperienceSchema>;
export type TailoredResume = z.infer<typeof TailoredResumeSchema>;
export type GapImportance = z.infer<typeof GapImportanceSchema>;
export type SuggestedAction = z.infer<typeof SuggestedActionSchema>;
export type ResumeGap = z.infer<typeof ResumeGapSchema>;
export type GapReport = z.infer<typeof GapReportSchema>;
export type TailoringRun = z.infer<typeof TailoringRunSchema>;
