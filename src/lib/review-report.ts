import type { Issue, ReviewResult, Severity } from "@/types/review"

export const severityLabels: Record<Severity, string> = {
  danger: "Bug / Security",
  warning: "Warning",
  info: "Suggestion",
  success: "Good",
}

export function issueLine(issue: Issue) {
  return "Line " + issue.line + (issue.endLine && issue.endLine !== issue.line ? "-" + issue.endLine : "")
}

export function reviewMarkdown(result: ReviewResult) {
  const entries = result.issues.map((issue, index) => {
    const lines = [
      "### " + (index + 1) + ". " + issue.title,
      "",
      "**" + (severityLabels[issue.severity] ?? "Finding") + "** · " + issueLine(issue),
      "",
      issue.explanation,
    ]

    if (issue.fix) {
      const fenceLength = Math.max(3, ...(issue.fix.match(/`+/g) ?? []).map((group) => group.length + 1))
      const fence = "`".repeat(fenceLength)
      const language = result.language.toLowerCase().replace(/[^a-z0-9_+-]/g, "")
      lines.push("", "**Suggested fix**", "", fence + language, issue.fix, fence)
    }

    return lines.join("\n")
  })

  return [
    "# Coderian code review",
    "**Score:** " + result.score + "/100  \n**Language:** " + result.language,
    result.summary,
    "## Findings",
    ...(entries.length > 0 ? entries : ["No issues found."]),
  ].join("\n\n") + "\n"
}

export function downloadReport(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
