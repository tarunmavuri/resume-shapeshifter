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

const CONF_LABEL: Record<string, string> = {
  high: "HIGH",
  medium: "MED",
  low: "LOW",
  manual: "MANUAL",
};

const s = StyleSheet.create({
  page: {
    fontFamily: "Inter",
    fontSize: 9,
    color: "#111111",
    paddingTop: 48,
    paddingBottom: 48,
    paddingHorizontal: 40,
    backgroundColor: "#FFFFFF",
    lineHeight: 1.4,
  },

  // ─── Cover page ─────────────────────────────────────────────────────────────
  coverPage: { justifyContent: "center", flex: 1 },
  appBrand: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: "#888888",
    marginBottom: 24,
  },
  coverTitle: { fontSize: 26, fontWeight: 700, marginBottom: 4 },
  coverCompany: { fontSize: 14, color: "#444444", marginBottom: 32 },
  scoreLine: { flexDirection: "row", gap: 16, marginBottom: 8 },
  scoreBadge: {
    borderWidth: 1.5,
    borderColor: "#111111",
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
  },
  scoreNum: { fontSize: 22, fontWeight: 700 },
  scoreLabel: { fontSize: 7.5, color: "#666666", letterSpacing: 0.5 },
  scoreDelta: {
    fontSize: 14,
    fontWeight: 700,
    color: "#111111",
    alignSelf: "center",
  },
  coverDate: { fontSize: 8.5, color: "#888888", marginBottom: 24 },
  coverDivider: { borderBottomWidth: 1, borderBottomColor: "#111111", marginBottom: 20 },
  disclaimer: {
    fontSize: 8,
    color: "#666666",
    lineHeight: 1.6,
    borderWidth: 0.75,
    borderColor: "#CCCCCC",
    padding: 10,
    marginTop: 24,
  },

  // ─── Section headings ───────────────────────────────────────────────────────
  sectionHeading: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#111111",
  },
  pageTitle: { fontSize: 13, fontWeight: 700, marginBottom: 2 },
  pageSubtitle: { fontSize: 9, color: "#666666", marginBottom: 12 },

  // ─── Bullet diff table ──────────────────────────────────────────────────────
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#111111",
    color: "#FFFFFF",
    paddingVertical: 5,
    paddingHorizontal: 4,
    marginBottom: 2,
  },
  colOriginal: { flex: 3, paddingRight: 6 },
  colTailored: { flex: 3, paddingRight: 6 },
  colReason: { flex: 3, paddingRight: 6 },
  colConf: { flex: 1, textAlign: "center" },
  headerText: { fontSize: 7.5, fontWeight: 700, color: "#FFFFFF" },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E0E0E0",
  },
  tableRowChanged: { backgroundColor: "#F8F8F8" },
  tableRowUnchanged: { backgroundColor: "#FFFFFF" },
  cellText: { fontSize: 8, lineHeight: 1.45, color: "#222222" },
  cellTextMuted: { fontSize: 8, lineHeight: 1.45, color: "#999999" },
  keywordTag: {
    fontSize: 7,
    backgroundColor: "#000000",
    color: "#FFFFFF",
    paddingHorizontal: 3,
    paddingVertical: 1,
    marginRight: 2,
    marginBottom: 2,
  },
  confBadge: {
    fontSize: 7,
    fontWeight: 700,
    textAlign: "center",
    paddingVertical: 2,
    paddingHorizontal: 3,
    borderWidth: 0.75,
    borderColor: "#111111",
  },
  riskNote: { fontSize: 7, color: "#555555", marginTop: 3, fontStyle: "italic" },

  // ─── Gap analysis table ─────────────────────────────────────────────────────
  gapTableHeader: {
    flexDirection: "row",
    backgroundColor: "#111111",
    paddingVertical: 5,
    paddingHorizontal: 4,
    marginBottom: 2,
  },
  gapColName: { flex: 2.5 },
  gapColImportance: { flex: 1 },
  gapColEvidence: { flex: 3 },
  gapColAction: { flex: 2 },
  gapRow: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E0E0E0",
  },
  gapRowHigh: { backgroundColor: "#F8F8F8" },
  importanceBadge: {
    fontSize: 7,
    fontWeight: 700,
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderWidth: 0.75,
    borderColor: "#111111",
  },

  // ─── JD Summary page ────────────────────────────────────────────────────────
  jdListItem: { fontSize: 8.5, marginBottom: 3, flexDirection: "row" },
  jdDot: { width: 10, color: "#111111" },
  jdItemText: { flex: 1, color: "#222222" },
  jdSubTitle: { fontSize: 9, fontWeight: 600, marginTop: 8, marginBottom: 4 },
  jdTagRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  jdTag: {
    borderWidth: 0.75,
    borderColor: "#111111",
    paddingHorizontal: 5,
    paddingVertical: 2,
    fontSize: 7.5,
  },
});

const ACTION_LABEL: Record<string, string> = {
  add_if_true: "Add if you have this",
  leave_out: "Leave out",
  mention_in_skills: "Mention in skills",
  add_project_bullet: "Add project bullet",
  address_in_interview: "Address in interview",
};

interface Props {
  run: TailoringRun;
}

export function ComparisonPDFTemplate({ run }: Props) {
  const { beforeScore, afterScore, jdProfile, tailoredResume, gapReport } = run;
  const contact = run.resumeProfile.contact;
  const delta = afterScore.overallScore - beforeScore.overallScore;
  const analysisDate = new Date(run.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Document
      title={`${contact.name} — Resume Comparison Report`}
      author="Resume Shapeshifter"
    >
      {/* ═══════════════════════════════════ PAGE 1: Cover ══════════════════════ */}
      <Page size="LETTER" style={s.page}>
        <View style={s.coverPage}>
          <Text style={s.appBrand}>Resume Shapeshifter — Analysis Report</Text>
          <View style={s.coverDivider} />

          <Text style={s.coverTitle}>{jdProfile.jobTitle}</Text>
          {jdProfile.company && (
            <Text style={s.coverCompany}>@ {jdProfile.company}</Text>
          )}

          <Text style={s.coverDate}>Candidate: {contact.name}  ·  {analysisDate}</Text>

          <View style={s.scoreLine}>
            <View style={s.scoreBadge}>
              <Text style={s.scoreNum}>{beforeScore.overallScore}</Text>
              <Text style={s.scoreLabel}>BEFORE SCORE / 100</Text>
            </View>
            <Text style={s.scoreDelta}>→</Text>
            <View style={s.scoreBadge}>
              <Text style={s.scoreNum}>{afterScore.overallScore}</Text>
              <Text style={s.scoreLabel}>AFTER SCORE / 100</Text>
            </View>
            <View style={{ alignSelf: "center" }}>
              <Text style={{ fontSize: 12, fontWeight: 700, color: "#111111" }}>
                {delta >= 0 ? `▲ +${delta}` : `▼ ${delta}`} pts
              </Text>
            </View>
          </View>

          <View style={s.disclaimer}>
            <Text style={{ fontWeight: 700, marginBottom: 4 }}>
              ⚠ Truthfulness Disclaimer
            </Text>
            <Text>
              This document was generated by an AI assistant. All bullet rewrites are
              intended to better present existing, verifiable experience — NOT to fabricate
              achievements. You must review every rewritten bullet before submitting this
              resume. Bullets marked with a risk flag require particular attention.
              Resume Shapeshifter and its authors accept no liability for inaccurate
              representations made on a submitted resume.
            </Text>
          </View>
        </View>
      </Page>

      {/* ═══════════════════ PAGES 2+: Bullet-by-Bullet Comparison ════════════ */}
      {tailoredResume.tailoredExperience.map((exp, ei) => (
        <Page key={ei} size="LETTER" style={s.page}>
          <Text style={s.pageTitle}>
            {exp.company} — {exp.title}
          </Text>
          <Text style={s.pageSubtitle}>
            {exp.startDate} – {exp.endDate}  ·  Bullet comparison
          </Text>

          {/* Table header */}
          <View style={s.tableHeader}>
            <View style={s.colOriginal}>
              <Text style={s.headerText}>Original Bullet</Text>
            </View>
            <View style={s.colTailored}>
              <Text style={s.headerText}>Tailored Bullet</Text>
            </View>
            <View style={s.colReason}>
              <Text style={s.headerText}>Change Reason + Keywords</Text>
            </View>
            <View style={s.colConf}>
              <Text style={s.headerText}>Conf.</Text>
            </View>
          </View>

          {exp.bullets.map((b, bi) => (
            <View
              key={bi}
              style={[
                s.tableRow,
                b.unchanged ? s.tableRowUnchanged : s.tableRowChanged,
              ]}
            >
              <View style={s.colOriginal}>
                <Text style={b.unchanged ? s.cellTextMuted : s.cellText}>
                  {b.original}
                </Text>
              </View>
              <View style={s.colTailored}>
                <Text style={b.unchanged ? s.cellTextMuted : s.cellText}>
                  {b.unchanged ? "— unchanged —" : b.tailored}
                </Text>
              </View>
              <View style={s.colReason}>
                {b.unchanged ? (
                  <Text style={s.cellTextMuted}>No changes needed</Text>
                ) : (
                  <>
                    <Text style={s.cellText}>{b.changeReason}</Text>
                    {b.keywordsAddressed.length > 0 && (
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          marginTop: 4,
                        }}
                      >
                        {b.keywordsAddressed.map((kw, ki) => (
                          <Text key={ki} style={s.keywordTag}>
                            {kw}
                          </Text>
                        ))}
                      </View>
                    )}
                    {b.riskFlag && (
                      <Text style={s.riskNote}>⚠ {b.riskFlag}</Text>
                    )}
                  </>
                )}
              </View>
              <View style={s.colConf}>
                <Text style={s.confBadge}>
                  {b.unchanged ? "—" : CONF_LABEL[b.confidence] ?? b.confidence}
                </Text>
              </View>
            </View>
          ))}
        </Page>
      ))}

      {/* ══════════════════════════ PAGE N-1: Gap Analysis ═════════════════════ */}
      <Page size="LETTER" style={s.page}>
        <Text style={s.pageTitle}>Gap Analysis</Text>
        <Text style={s.pageSubtitle}>
          {gapReport.totalGapCount} gaps identified · {gapReport.highPriorityCount} high priority
        </Text>

        <View style={s.gapTableHeader}>
          <View style={s.gapColName}>
            <Text style={s.headerText}>Requirement</Text>
          </View>
          <View style={s.gapColImportance}>
            <Text style={s.headerText}>Priority</Text>
          </View>
          <View style={s.gapColEvidence}>
            <Text style={s.headerText}>JD Evidence</Text>
          </View>
          <View style={s.gapColAction}>
            <Text style={s.headerText}>Suggested Action</Text>
          </View>
        </View>

        {gapReport.gaps.map((gap, gi) => (
          <View
            key={gi}
            style={[s.gapRow, gap.importance === "high" ? s.gapRowHigh : {}]}
          >
            <View style={s.gapColName}>
              <Text style={{ ...s.cellText, fontWeight: gap.importance === "high" ? 700 : 400 }}>
                {gap.name}
              </Text>
              {gap.resumeEvidence && (
                <Text style={s.cellTextMuted}>Resume: {gap.resumeEvidence}</Text>
              )}
            </View>
            <View style={s.gapColImportance}>
              <Text style={s.importanceBadge}>
                {gap.importance.toUpperCase()}
              </Text>
            </View>
            <View style={s.gapColEvidence}>
              <Text style={s.cellText}>{gap.jdEvidence}</Text>
            </View>
            <View style={s.gapColAction}>
              <Text style={s.cellText}>
                {ACTION_LABEL[gap.suggestedAction] ?? gap.suggestedAction}
              </Text>
            </View>
          </View>
        ))}
      </Page>

      {/* ══════════════════════════ PAGE N: JD Requirements Summary ════════════ */}
      <Page size="LETTER" style={s.page}>
        <Text style={s.pageTitle}>Job Description Requirements</Text>
        <Text style={s.pageSubtitle}>
          {jdProfile.jobTitle}
          {jdProfile.company ? ` @ ${jdProfile.company}` : ""}
          {jdProfile.seniorityLevel ? `  ·  ${jdProfile.seniorityLevel}` : ""}
        </Text>

        {/* Required Skills */}
        {jdProfile.requiredSkills.length > 0 && (
          <>
            <Text style={s.jdSubTitle}>Required Skills</Text>
            <View style={s.jdTagRow}>
              {jdProfile.requiredSkills.map((sk, i) => (
                <Text key={i} style={{ ...s.jdTag, backgroundColor: "#111111", color: "#FFFFFF", borderColor: "#111111" }}>
                  {sk}
                </Text>
              ))}
            </View>
          </>
        )}

        {/* Preferred Skills */}
        {jdProfile.preferredSkills.length > 0 && (
          <>
            <Text style={s.jdSubTitle}>Preferred Skills</Text>
            <View style={s.jdTagRow}>
              {jdProfile.preferredSkills.map((sk, i) => (
                <Text key={i} style={s.jdTag}>
                  {sk}
                </Text>
              ))}
            </View>
          </>
        )}

        {/* Tools */}
        {jdProfile.tools.length > 0 && (
          <>
            <Text style={s.jdSubTitle}>Tools & Technologies</Text>
            <View style={s.jdTagRow}>
              {jdProfile.tools.map((t, i) => (
                <Text key={i} style={s.jdTag}>
                  {t}
                </Text>
              ))}
            </View>
          </>
        )}

        {/* Responsibilities */}
        {jdProfile.responsibilities.length > 0 && (
          <>
            <Text style={s.jdSubTitle}>Key Responsibilities</Text>
            {jdProfile.responsibilities.map((r, i) => (
              <View key={i} style={s.jdListItem}>
                <Text style={s.jdDot}>•</Text>
                <Text style={s.jdItemText}>{r}</Text>
              </View>
            ))}
          </>
        )}

        {/* Qualifications */}
        {jdProfile.qualifications.length > 0 && (
          <>
            <Text style={s.jdSubTitle}>Qualifications</Text>
            {jdProfile.qualifications.map((q, i) => (
              <View key={i} style={s.jdListItem}>
                <Text style={s.jdDot}>•</Text>
                <Text style={s.jdItemText}>{q}</Text>
              </View>
            ))}
          </>
        )}

        {/* Scoring breakdown */}
        <Text style={{ ...s.jdSubTitle, marginTop: 16 }}>Score Breakdown (After Tailoring)</Text>
        {[
          { label: "Skill Coverage", score: afterScore.skillCoverageScore },
          { label: "Responsibility Alignment", score: afterScore.responsibilityAlignmentScore },
          { label: "Keyword Match", score: afterScore.keywordScore },
          { label: "Seniority Alignment", score: afterScore.seniorityScore },
        ].map((dim, i) => (
          <View
            key={i}
            style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 3 }}
          >
            <Text style={{ fontSize: 8.5, color: "#444444" }}>{dim.label}</Text>
            <Text style={{ fontSize: 8.5, fontWeight: 700 }}>{dim.score}/100</Text>
          </View>
        ))}
      </Page>
    </Document>
  );
}
