"use client"

import { useState } from "react"
import { Download, LoaderCircle } from "lucide-react"
import type { ReviewResult } from "@/types/review"
import { downloadReport, reviewMarkdown } from "@/lib/review-report"
import { ScoreRing } from "./ScoreRing"
import { IssueCard } from "./IssueCard"
import { Button } from "@/components/ui/button"

interface ReviewPanelProps {
  result: ReviewResult
  narrativeLanguage: "en" | "bn"
  reviewNumber: number
}

export function ReviewPanel({ result, narrativeLanguage, reviewNumber }: ReviewPanelProps) {
  const counts = {
    danger: result.issues.filter((i) => i.severity === "danger").length,
    warning: result.issues.filter((i) => i.severity === "warning").length,
    info: result.issues.filter((i) => i.severity === "info").length,
    success: result.issues.filter((i) => i.severity === "success").length,
  }

  const [isExporting, setIsExporting] = useState(false)
  const [exportError, setExportError] = useState(false)
  const reportName = "coderian-review-" + reviewNumber

  function exportToMarkdown() {
    const blob = new Blob([reviewMarkdown(result)], { type: "text/markdown;charset=utf-8" })
    downloadReport(blob, reportName + ".md")
  }

  async function exportToPDF() {
    if (isExporting) return
    setIsExporting(true)
    setExportError(false)
    try {
      const { createReviewPdf } = await import("./ReviewReportPdf")
      downloadReport(await createReviewPdf(result, narrativeLanguage), reportName + ".pdf")
    } catch {
      setExportError(true)
    } finally {
      setIsExporting(false)
    }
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
                aria-label="Download Markdown"
              >
                Markdown
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={exportToPDF}
                className="review-export"
                disabled={isExporting}
              >
                {isExporting ? (
                  <><LoaderCircle className="loading-icon" aria-hidden="true" /> Preparing PDF…</>
                ) : (
                  <><Download aria-hidden="true" /> Download PDF</>
                )}
              </Button>
            </div>
          </div>
          {exportError && <p className="review-export-error" role="alert">The PDF couldn’t be prepared. Try again or download Markdown.</p>}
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


