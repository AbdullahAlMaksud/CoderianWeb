"use client"

import type { ReviewResult } from "@/types/review"
import { ScoreRing } from "./ScoreRing"
import { IssueCard } from "./IssueCard"
import { Button } from "@/components/ui/button"

interface ReviewPanelProps {
  result: ReviewResult
}

export function ReviewPanel({ result }: ReviewPanelProps) {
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
  }

  const exportToPDF = () => {
    if (!result) return
    
    const printWindow = window.open("", "_blank")
    if (!printWindow) return
    
    let html = `
      <html>
        <head>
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
            <div class="meta-item"><strong>Score:</strong> <span class="score">${result.score}</span>/100</div>
            <div class="meta-item"><strong>Language:</strong> ${result.language}</div>
            <div class="meta-item"><strong>Summary:</strong> ${result.summary}</div>
          </div>
          
          <h2>Detailed Issues</h2>
    `
    
    result.issues.forEach((issue, index) => {
      const sevClass = `severity-${issue.severity}`
      const sevLabel = issue.severity === "danger" ? "Bug/Security" : issue.severity === "warning" ? "Warning" : issue.severity === "info" ? "Suggestion" : "Good"
      
      html += `
        <div class="issue-card">
          <div class="issue-header">
            <span class="severity-badge ${sevClass}">${sevLabel}</span>
            <span class="issue-title">${index + 1}. ${issue.title}</span>
          </div>
          <div class="issue-line">Line ${issue.line}${issue.endLine && issue.endLine !== issue.line ? `-${issue.endLine}` : ""}</div>
          <div class="issue-explanation">${issue.explanation}</div>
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
    <div className="flex flex-col gap-0">
      <div className="p-5 pb-4 border-b border-[var(--border)] flex gap-5 items-start">
        <ScoreRing score={result.score} size={80} />
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-[var(--text-dim)] uppercase tracking-wider font-semibold mb-1 flex items-center justify-between">
            <span>{result.language}</span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="xs"
                onClick={exportToMarkdown}
                className="h-6 text-[10px] text-muted-foreground hover:text-foreground font-semibold px-2 border border-[var(--border)] bg-muted/20"
              >
                MD
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={exportToPDF}
                className="h-6 text-[10px] text-muted-foreground hover:text-foreground font-semibold px-2 border border-[var(--border)] bg-muted/20"
              >
                PDF
              </Button>
            </div>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3.5">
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

      <div className="p-4 px-5 flex flex-col gap-2">
        {result.issues.length === 0 ? (
          <div className="text-center py-10 text-[var(--text-dim)]">
            <div className="text-3xl mb-2">✓</div>
            <div className="text-xs font-semibold">No issues found</div>
          </div>
        ) : (
          result.issues.map((issue, i) => (
            <IssueCard key={i} issue={issue} index={i} />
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
      className="text-[10px] px-2.5 py-0.5 rounded-full border font-semibold"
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


