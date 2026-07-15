import type { TailoredResume, ResumeProfile } from "@/lib/schemas";

/**
 * Serialises a tailored resume into a clean Markdown document.
 * Combines tailored bullets from TailoredResume with the original
 * contact, education, certifications from ResumeProfile.
 */
export function tailoredResumeToMarkdown(
  tailored: TailoredResume,
  original: ResumeProfile
): string {
  const lines: string[] = [];
  const { contact } = original;

  // ─── Header ──────────────────────────────────────────────────────────────
  lines.push(`# ${contact.name}`);

  const contactParts = [
    contact.email,
    contact.phone,
    contact.location,
    contact.linkedin,
    contact.github,
  ].filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join("  |  "));
  }
  lines.push("");

  // ─── Summary ─────────────────────────────────────────────────────────────
  if (tailored.tailoredSummary) {
    lines.push("## Summary");
    lines.push("");
    lines.push(tailored.tailoredSummary);
    lines.push("");
  }

  // ─── Skills ──────────────────────────────────────────────────────────────
  if (tailored.tailoredSkills.length > 0) {
    lines.push("## Skills");
    lines.push("");
    lines.push(tailored.tailoredSkills.join(" · "));
    lines.push("");
  }

  // ─── Experience ──────────────────────────────────────────────────────────
  if (tailored.tailoredExperience.length > 0) {
    lines.push("## Experience");
    lines.push("");
    for (const exp of tailored.tailoredExperience) {
      lines.push(`### ${exp.title} — ${exp.company}`);
      lines.push(`*${exp.startDate} – ${exp.endDate}*`);
      lines.push("");
      for (const bullet of exp.bullets) {
        lines.push(`- ${bullet.tailored}`);
      }
      lines.push("");
    }
  }

  // ─── Projects ────────────────────────────────────────────────────────────
  if (tailored.tailoredProjects.length > 0) {
    lines.push("## Projects");
    lines.push("");
    for (const proj of tailored.tailoredProjects) {
      lines.push(`### ${proj.name}`);
      if (proj.description) {
        lines.push(`*${proj.description}*`);
        lines.push("");
      }
      for (const bullet of proj.bullets) {
        lines.push(`- ${bullet}`);
      }
      if (proj.technologies.length > 0) {
        lines.push(`**Technologies:** ${proj.technologies.join(", ")}`);
      }
      lines.push("");
    }
  }

  // ─── Education ───────────────────────────────────────────────────────────
  if (original.education.length > 0) {
    lines.push("## Education");
    lines.push("");
    for (const edu of original.education) {
      lines.push(
        `**${edu.institution}** — ${edu.degree}${edu.field ? `, ${edu.field}` : ""}${
          edu.graduationDate ? ` (${edu.graduationDate})` : ""
        }`
      );
    }
    lines.push("");
  }

  // ─── Certifications ──────────────────────────────────────────────────────
  if (original.certifications.length > 0) {
    lines.push("## Certifications");
    lines.push("");
    for (const cert of original.certifications) {
      lines.push(`- ${cert}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
