"use client"

import { useId, useState } from "react"
import type { Issue } from "@/types/review"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AlertCircle, AlertTriangle, Info, CheckCircle2, ChevronDown, Copy, Check } from "lucide-react"

interface IssueCardProps {
  issue: Issue
  index: number
  narrativeLanguage: "en" | "bn"
}

const SEVERITY_CONFIG = {
  danger: {
    color: "var(--danger)",
    bg: "var(--danger-bg)",
    border: "rgba(248,113,113,0.2)",
    icon: <AlertCircle className="w-4 h-4" style={{ color: "var(--danger)" }} />,
    label: "Bug / Security",
  },
  warning: {
    color: "var(--warning)",
    bg: "var(--warning-bg)",
    border: "rgba(251,191,36,0.2)",
    icon: <AlertTriangle className="w-4 h-4" style={{ color: "var(--warning)" }} />,
    label: "Warning",
  },
  info: {
    color: "var(--info)",
    bg: "var(--info-bg)",
    border: "rgba(96,165,250,0.2)",
    icon: <Info className="w-4 h-4" style={{ color: "var(--info)" }} />,
    label: "Suggestion",
  },
  success: {
    color: "var(--success)",
    bg: "var(--success-bg)",
    border: "rgba(74,222,128,0.2)",
    icon: <CheckCircle2 className="w-4 h-4" style={{ color: "var(--success)" }} />,
    label: "Good",
  },
}

export function IssueCard({ issue, index, narrativeLanguage }: IssueCardProps) {
  const [expanded, setExpanded] = useState(index < 2)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const detailId = useId()
  const cfg = SEVERITY_CONFIG[issue.severity] ?? SEVERITY_CONFIG.info

  const handleCopy = async () => {
    if (!issue.fix) return
    try {
      await navigator.clipboard.writeText(issue.fix)
      setCopyFailed(false)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopyFailed(true)
    }
  }

  return (
    <div
      className="review-issue"
      style={{
        background: expanded ? cfg.bg : "var(--surface2)",
        borderColor: expanded ? cfg.border : "var(--border)",
      }}
    >
      <button type="button" className="review-issue-trigger" aria-expanded={expanded} aria-controls={detailId} onClick={() => setExpanded(!expanded)}>
        <span className="flex-shrink-0">
          {cfg.icon}
        </span>
        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-1.5 flex-wrap">
            <span className="review-issue-title" lang={narrativeLanguage}>
              {issue.title}
            </span>
            <span
              className="review-chip"
              style={{
                background: cfg.bg,
                color: cfg.color,
                borderColor: cfg.border,
              }}
            >
              {cfg.label}
            </span>
          </span>
          <span className="review-issue-line">
            Line {issue.line}
            {issue.endLine && issue.endLine !== issue.line ? `–${issue.endLine}` : ""}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-[var(--text-dim)] transition-transform duration-200 flex-shrink-0",
            expanded && "rotate-180"
          )}
        />
      </button>

        <div id={detailId} hidden={!expanded} className="review-issue-detail" style={{ borderColor: cfg.border }}>
          <p lang={narrativeLanguage}>
            {issue.explanation}
          </p>

          {issue.fix && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="review-issue-line">
                  Suggested fix
                </span>
                <Button
                  onClick={handleCopy}
                  variant="ghost"
                  size="xs"
                  className={cn(
                    "review-export gap-1",
                    copied ? "text-[var(--success)]" : "text-[var(--text-muted)]"
                  )}
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              {copyFailed && <p role="status">Clipboard unavailable. Select the fix to copy it manually.</p>}
              <pre data-lenis-prevent><code>{issue.fix}</code></pre>
            </div>
          )}
        </div>
    </div>
  )
}
