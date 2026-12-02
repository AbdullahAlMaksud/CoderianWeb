"use client"

import type { ReviewResult } from "@/types/review"
import { ScoreRing } from "./ScoreRing"
import { IssueCard } from "./IssueCard"
import { Button } from "@/components/ui/button"

interface ReviewPanelProps {
  result: ReviewResult
  narrativeLanguage: "en" | "bn"
}

export function ReviewPanel({ result, narrativeLanguage }: ReviewPanelProps) {
  const counts = {
    danger: result.issues.filter((i) => i.severity === "danger").length,
    warning: result.issues.filter((i) => i.severity === "warning").length,
    info: result.issues.filter((i) => i.severity === "info").length,
    success: result.issues.filter((i) => i.severity === "success").length,
  }

  const exportToMarkdown = () => {
    if (!result) return
    
    let md = `# Code Review Findings\n\n`
    md += `**Score:** ${result.score}/100 (${result.score >= 80 ? "Great" : result.score >= 60 ? "Good" : result.score >= 40 ? "Fair" : "Poor"})\n`
    md += `**Language:** ${result.language}\n`
    md += `**Summary:** ${result.summary}\n\n`
    md += `## Review Details\n\n`
    
    result.issues.forEach((issue, index) => {
      md += `### ${index + 1}. [${issue.severity.toUpperCase()}] ${issue.title}\n`
      md += `- **Line:** ${issue.line}${issue.endLine && issue.endLine !== issue.line ? `-${issue.endLine}` : ""}\n`
      md += `- **Explanation:** ${issue.explanation}\n`
      if (issue.fix) {
        md += `- **Recommended Fix:**\n  \`\`\`${result.language.toLowerCase()}\n  ${issue.fix.split('\n').join('\n  ')}\n  \`\`\`\n`
      }
      md += `\n---\n\n`
    })
    
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.setAttribute("download", `code-review-findings.md`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const exportToPDF = () => {
    if (!result) return
    
    const printWindow = window.open("", "_blank")
    if (!printWindow) return
    printWindow.opener = null
    
    let html = `
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <title>Code Review Findings</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #1f2937;
              padding: 40px;
              line-height: 1.5;
              background: #ffffff;
            }
            h1 {
              font-size: 24px;
              color: #111827;
              border-bottom: 2px solid #e5e7eb;
              padding-bottom: 12px;
              margin-bottom: 20px;
            }
            .meta {
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 16px;
              margin-bottom: 30px;
            }
            .meta-item {
              margin-bottom: 8px;
            }
            .meta-item strong {
              color: #374151;
            }
            .score {
              font-size: 20px;
              font-weight: bold;
              color: ${result.score >= 80 ? "#10b981" : result.score >= 40 ? "#f59e0b" : "#ef4444"};
            }
            .issue-card {
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 16px;
              margin-bottom: 20px;
              page-break-inside: avoid;
            }
            .issue-header {
              display: flex;
              align-items: center;
              gap: 10px;
              margin-bottom: 10px;
            }
            .issue-title {
              font-size: 16px;
              font-weight: bold;
              color: #111827;
            }
            .severity-badge {
              font-size: 11px;
              font-weight: 600;
              padding: 2px 8px;
              border-radius: 99px;
              text-transform: uppercase;
            }
            .severity-danger { background: #fee2e2; color: #ef4444; }
            .severity-warning { background: #fef3c7; color: #d97706; }
            .severity-info { background: #e0f2fe; color: #0284c7; }
            .severity-success { background: #dcfce7; color: #16a34a; }
            .issue-line {
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 10px;
            }
            .issue-explanation {
              font-size: 14px;
              color: #4b5563;
              margin-bottom: 12px;
            }
            pre {
              background: #f3f4f6;
              border: 1px solid #e5e7eb;
              border-radius: 6px;
              padding: 12px;
              font-family: monospace;
              font-size: 12px;
              overflow-x: auto;
              white-space: pre-wrap;
              word-break: break-all;
            }
          </style>
        </head>
        <body>
          <h1>Code Review Findings Report</h1>
          <div class="meta">
            <div class="meta-item"><strong>Score:</strong> <span class="score">${escapeHtml(String(result.score))}</span>/100</div>
            <div class="meta-item"><strong>Language:</strong> ${escapeHtml(result.language)}</div>
            <div class="meta-item"><strong>Summary:</strong> <span lang="${narrativeLanguage}">${escapeHtml(result.summary)}</span></div>
          </div>
          
          <h2>Detailed Issues</h2>
    `
    
    result.issues.forEach((issue, index) => {
      const sevClass = `severity-${issue.severity}`
      const sevLabel = issue.severity === "danger" ? "Bug/Security" : issue.severity === "warning" ? "Warning" : issue.severity === "info" ? "Suggestion" : "Good"
      
      html += `
        <div class="issue-card">
          <div class="issue-header">
            <span class="severity-badge ${escapeHtml(sevClass)}">${sevLabel}</span>
            <span class="issue-title" lang="${narrativeLanguage}">${index + 1}. ${escapeHtml(issue.title)}</span>
          </div>
          <div class="issue-line">Line ${escapeHtml(String(issue.line))}${issue.endLine && issue.endLine !== issue.line ? `-${escapeHtml(String(issue.endLine))}` : ""}</div>
          <div class="issue-explanation" lang="${narrativeLanguage}">${escapeHtml(issue.explanation)}</div>
      `
      
      if (issue.fix) {
        html += `
          <div style="margin-top: 10px;">
            <div style="font-size: 11px; font-weight: bold; color: #6b7280; text-transform: uppercase; margin-bottom: 4px;">Recommended Fix:</div>
            <pre>${escapeHtml(issue.fix)}</pre>
          </div>
        `
      }
      
      html += `</div>`
    })
    
    html += `
        </body>
      </html>
    `
    
    printWindow.document.write(html)
    printWindow.document.close()
    
    printWindow.onload = () => {
      printWindow.print()
    }
    setTimeout(() => {
      try {
        printWindow.print()
      } catch (e) {}
    }, 500)
  }

  const escapeHtml = (text: string) => {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;")
  }

  return (
    <div className="flex flex-col">
      <span className="sr-only" role="status">Review complete</span>
      <div className="px-3 py-4 sm:px-4 border-b border-[var(--border)] flex gap-3 items-start">
        <ScoreRing score={result.score} size={60} />
        <div className="flex-1 min-w-0">
          <div className="review-summary-heading">
            <span>{result.language}</span>
            <div className="flex flex-wrap gap-1">
              <Button
                variant="ghost"
                size="xs"
                onClick={exportToMarkdown}
                className="review-export"
                aria-label="Export Markdown"
              >
                MD
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={exportToPDF}
                className="review-export"
                aria-label="Print or save PDF"
              >
                PDF
              </Button>
            </div>
          </div>
          <p className="review-summary" lang={narrativeLanguage}>
            {result.summary}
          </p>
          <div className="flex gap-2 flex-wrap">
            {counts.danger > 0 && (
              <Chip color="var(--danger)" bg="var(--danger-bg)" border="rgba(248,113,113,0.2)">
                {counts.danger} bug{counts.danger > 1 ? "s" : ""}
              </Chip>
            )}
            {counts.warning > 0 && (
              <Chip color="var(--warning)" bg="var(--warning-bg)" border="rgba(251,191,36,0.2)">
                {counts.warning} warning{counts.warning > 1 ? "s" : ""}
              </Chip>
            )}
            {counts.info > 0 && (
              <Chip color="var(--info)" bg="var(--info-bg)" border="rgba(96,165,250,0.2)">
                {counts.info} suggestion{counts.info > 1 ? "s" : ""}
              </Chip>
            )}
            {counts.success > 0 && (
              <Chip color="var(--success)" bg="var(--success-bg)" border="rgba(74,222,128,0.2)">
                {counts.success} good
              </Chip>
            )}
          </div>
        </div>
      </div>

      <div className="p-3 sm:p-4 flex flex-col gap-2">
        {result.issues.length === 0 ? (
          <p className="text-center py-5 text-sm text-[var(--text-muted)]">No issues found</p>
        ) : (
          result.issues.map((issue, i) => (
            <IssueCard key={i} issue={issue} index={i} narrativeLanguage={narrativeLanguage} />
          ))
        )}
      </div>
    </div>
  )
}

function Chip({
  children,
  color,
  bg,
  border,
}: {
  children: React.ReactNode
  color: string
  bg: string
  border: string
}) {
  return (
    <span
      className="review-chip"
      style={{
        background: bg,
        color,
        borderColor: border,
      }}
    >
      {children}
    </span>
  )
}


