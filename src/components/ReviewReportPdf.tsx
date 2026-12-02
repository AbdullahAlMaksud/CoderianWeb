"use client"

import { Document, Font, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer"
import { issueLine, severityLabels } from "@/lib/review-report"
import type { ReviewResult, Severity } from "@/types/review"

const FONT = "Noto Sans Bengali"
Font.register({ family: FONT, src: "/fonts/noto-sans-bengali-regular.ttf" })

const styles = StyleSheet.create({
  page: { paddingTop: 48, paddingBottom: 56, paddingHorizontal: 49, color: "#171715", fontFamily: FONT, fontSize: 11, lineHeight: 1.45 },
  brand: { fontFamily: "Helvetica-Bold", fontSize: 10, letterSpacing: 2, marginBottom: 10 },
  title: { fontFamily: "Times-Bold", fontSize: 31, lineHeight: 1.12, marginBottom: 16 },
  meta: { backgroundColor: "#efefeb", padding: 13, marginBottom: 15 },
  score: { fontFamily: "Helvetica-Bold", fontSize: 14, lineHeight: 1.3, marginBottom: 3 },
  summary: { marginBottom: 21 },
  findings: { fontFamily: "Times-Bold", fontSize: 21, marginBottom: 6 },
  issue: { borderTopWidth: 0.8, borderTopColor: "#d9d9d2", paddingTop: 11, marginBottom: 14 },
  issueLabel: { fontFamily: "Helvetica-Bold", fontSize: 9, marginBottom: 4 },
  issueTitle: { fontSize: 13, color: "#171715", marginBottom: 5 },
  issueText: { color: "#44443f" },
  fixLabel: { fontFamily: "Helvetica-Bold", fontSize: 9, marginTop: 9, marginBottom: 3 },
  fix: { padding: 9, backgroundColor: "#f2f2ef", fontSize: 9.5, lineHeight: 1.35 },
  footer: { position: "absolute", top: 800, left: 49, right: 49, color: "#5f5f57", fontFamily: "Helvetica", fontSize: 9, lineHeight: 1.1, textAlign: "center" },
})

const severityColors: Record<Severity, string> = {
  danger: "#a52d2d",
  warning: "#82520b",
  info: "#2a5280",
  success: "#2e6140",
}

export function createReviewPdf(result: ReviewResult, language: "en" | "bn") {
  return pdf(
    <Document title="Coderian code review" creator="Coderian" language={language}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.brand}>CODERIAN</Text>
        <Text style={styles.title}>Code review report</Text>

        <View style={styles.meta} wrap={false}>
          <Text style={styles.score}>Score {result.score}/100</Text>
          <Text>Language: {result.language}</Text>
        </View>
        <Text style={styles.summary}>{result.summary}</Text>

        <Text style={styles.findings} minPresenceAhead={55}>Findings</Text>
        {result.issues.length === 0 && <Text>No issues found.</Text>}
        {result.issues.map((issue, index) => (
          <View key={index} style={styles.issue}>
            <View wrap={false} minPresenceAhead={22}>
              <Text style={[styles.issueLabel, { color: severityColors[issue.severity] ?? "#44443f" }]}>
                {severityLabels[issue.severity] ?? "Finding"}  /  {issueLine(issue)}
              </Text>
              <Text style={styles.issueTitle}>{issue.title}</Text>
            </View>
            <Text style={styles.issueText}>{issue.explanation}</Text>
            {issue.fix && (
              <>
                <Text style={styles.fixLabel} minPresenceAhead={35}>Suggested fix</Text>
                <Text style={styles.fix}>{issue.fix.replace(/\t/g, "  ").replace(/^ +/gm, (indent) => "\u00a0".repeat(indent.length))}</Text>
              </>
            )}
          </View>
        ))}

        <Text fixed style={styles.footer}
          render={({ pageNumber, totalPages }) => "Coderian / " + pageNumber + " of " + totalPages} />
      </Page>
    </Document>
  ).toBlob()
}
