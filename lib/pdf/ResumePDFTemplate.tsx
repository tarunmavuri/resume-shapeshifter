import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { TailoringRun } from "@/lib/schemas";

// Register clean sans-serif font
Font.register({
  family: "Inter",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff",
      fontWeight: 400,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hiJ-Ek-_EeA.woff",
      fontWeight: 600,
    },
    {
      src: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuFuYAZ9hiJ-Ek-_EeA.woff",
      fontWeight: 700,
    },
  ],
});

const s = StyleSheet.create({
  page: {
    fontFamily: "Inter",
    fontSize: 10,
    color: "#111111",
    paddingTop: 54,
    paddingBottom: 54,
    paddingHorizontal: 54,
    backgroundColor: "#FFFFFF",
    lineHeight: 1.45,
  },
  // ─── Header ────────────────────────────────────────────────────────────────
  name: {
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  contactRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    fontSize: 9,
    color: "#444444",
    marginBottom: 14,
  },
  contactItem: { color: "#444444" },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#111111",
    marginBottom: 10,
  },
  thinDivider: {
    borderBottomWidth: 0.5,
    borderBottomColor: "#CCCCCC",
    marginBottom: 8,
  },
  // ─── Section ────────────────────────────────────────────────────────────────
  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 5,
    color: "#111111",
  },
  section: { marginBottom: 12 },
  // ─── Summary ────────────────────────────────────────────────────────────────
  summary: { fontSize: 10, color: "#222222", lineHeight: 1.5 },
  // ─── Skills ─────────────────────────────────────────────────────────────────
  skillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  skillBadge: {
    borderWidth: 0.75,
    borderColor: "#111111",
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 8.5,
    color: "#111111",
  },
  // ─── Experience ─────────────────────────────────────────────────────────────
  expHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 3,
  },
  companyTitle: { fontSize: 10.5, fontWeight: 700, color: "#111111" },
  dates: { fontSize: 9, color: "#666666" },
  roleTitle: { fontSize: 9.5, color: "#444444", marginBottom: 4 },
  bulletRow: { flexDirection: "row", marginBottom: 2.5 },
  bulletDot: { width: 12, color: "#111111", fontSize: 10 },
  bulletText: { flex: 1, fontSize: 9.5, color: "#222222", lineHeight: 1.4 },
  expEntry: { marginBottom: 10 },
  // ─── Projects ───────────────────────────────────────────────────────────────
  projectName: { fontSize: 10, fontWeight: 700, marginBottom: 2 },
  projectDesc: { fontSize: 9.5, color: "#444444", marginBottom: 3 },
  techRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  techTag: { fontSize: 8.5, color: "#666666" },
  // ─── Education / Certs ─────────────────────────────────────────────────────
  eduRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 2,
  },
  eduInstitution: { fontSize: 10, fontWeight: 600 },
  eduDegree: { fontSize: 9.5, color: "#444444" },
  certText: { fontSize: 9.5, color: "#222222", marginBottom: 2 },
});

interface Props {
  run: TailoringRun;
}

export function ResumePDFTemplate({ run }: Props) {
  const { contact, education, certifications } = run.resumeProfile;
  const { tailoredSummary, tailoredSkills, tailoredExperience, tailoredProjects } =
    run.tailoredResume;

  const contactParts = [
    contact.email,
    contact.phone,
    contact.location,
    contact.linkedin,
    contact.github,
    contact.website,
  ].filter(Boolean) as string[];

  return (
    <Document
      title={`${contact.name} — Tailored Resume`}
      author="Resume Shapeshifter"
    >
      <Page size="LETTER" style={s.page}>
        {/* ─── Header ─────────────────────────────────────────── */}
        <Text style={s.name}>{contact.name}</Text>
        <View style={s.contactRow}>
          {contactParts.map((part, i) => (
            <Text key={i} style={s.contactItem}>
              {part}
              {i < contactParts.length - 1 ? "  ·" : ""}
            </Text>
          ))}
        </View>
        <View style={s.divider} />

        {/* ─── Summary ────────────────────────────────────────── */}
        {tailoredSummary && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Summary</Text>
            <Text style={s.summary}>{tailoredSummary}</Text>
          </View>
        )}

        {/* ─── Skills ─────────────────────────────────────────── */}
        {tailoredSkills.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Skills</Text>
            <View style={s.skillsRow}>
              {tailoredSkills.map((skill, i) => (
                <Text key={i} style={s.skillBadge}>
                  {skill}
                </Text>
              ))}
            </View>
          </View>
        )}

        {/* ─── Experience ─────────────────────────────────────── */}
        {tailoredExperience.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Experience</Text>
            {tailoredExperience.map((exp, ei) => (
              <View key={ei} style={s.expEntry}>
                <View style={s.expHeader}>
                  <Text style={s.companyTitle}>{exp.company}</Text>
                  <Text style={s.dates}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                <Text style={s.roleTitle}>{exp.title}</Text>
                {exp.bullets.map((b, bi) => (
                  <View key={bi} style={s.bulletRow}>
                    <Text style={s.bulletDot}>•</Text>
                    <Text style={s.bulletText}>{b.tailored}</Text>
                  </View>
                ))}
                {ei < tailoredExperience.length - 1 && (
                  <View style={{ ...s.thinDivider, marginTop: 8 }} />
                )}
              </View>
            ))}
          </View>
        )}

        {/* ─── Projects ───────────────────────────────────────── */}
        {tailoredProjects.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Projects</Text>
            {tailoredProjects.map((proj, pi) => (
              <View key={pi} style={{ marginBottom: 8 }}>
                <Text style={s.projectName}>{proj.name}</Text>
                {proj.description && (
                  <Text style={s.projectDesc}>{proj.description}</Text>
                )}
                {proj.bullets.map((b, bi) => (
                  <View key={bi} style={s.bulletRow}>
                    <Text style={s.bulletDot}>•</Text>
                    <Text style={s.bulletText}>{b}</Text>
                  </View>
                ))}
                {proj.technologies.length > 0 && (
                  <View style={{ ...s.techRow, marginTop: 3 }}>
                    <Text style={{ fontSize: 8.5, color: "#666666" }}>
                      Tech:{" "}
                    </Text>
                    {proj.technologies.map((t, ti) => (
                      <Text key={ti} style={s.techTag}>
                        {t}
                        {ti < proj.technologies.length - 1 ? "," : ""}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ─── Education ──────────────────────────────────────── */}
        {education.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Education</Text>
            {education.map((edu, ei) => (
              <View key={ei} style={s.eduRow}>
                <View>
                  <Text style={s.eduInstitution}>{edu.institution}</Text>
                  <Text style={s.eduDegree}>
                    {edu.degree}
                    {edu.field ? `, ${edu.field}` : ""}
                  </Text>
                </View>
                {edu.graduationDate && (
                  <Text style={s.dates}>{edu.graduationDate}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ─── Certifications ─────────────────────────────────── */}
        {certifications.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Certifications</Text>
            {certifications.map((cert, ci) => (
              <Text key={ci} style={s.certText}>
                • {cert}
              </Text>
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}
