"use client"

import { useState } from "react"
import type { Issue } from "@/types/review"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { AlertCircle, AlertTriangle, Info, CheckCircle2, ChevronDown, Copy, Check } from "lucide-react"

interface IssueCardProps {
  issue: Issue
  index: number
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

export function IssueCard({ issue, index }: IssueCardProps) {
  const [expanded, setExpanded] = useState(index < 2)
  const [copied, setCopied] = useState(false)
  const cfg = SEVERITY_CONFIG[issue.severity]

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (issue.fix) {
      await navigator.clipboard.writeText(issue.fix)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Card
      onClick={() => setExpanded((p) => !p)}
      className="cursor-pointer transition-all duration-200 overflow-hidden border"
      style={{
        background: expanded ? cfg.bg : "var(--surface2)",
        borderColor: expanded ? cfg.border : "var(--border)",
      }}
    >
      <div className="flex items-center gap-2.5 p-3.5">
        <span className="flex-shrink-0">
          {cfg.icon}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[var(--text)]">
              {issue.title}
            </span>
            <span
              className="text-[9px] px-1.5 py-0.5 rounded-full border flex-shrink-0 font-medium"
              style={{
                background: cfg.bg,
                color: cfg.color,
                borderColor: cfg.border,
              }}
            >
              {cfg.label}
            </span>
          </div>
          <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Line {issue.line}
            {issue.endLine && issue.endLine !== issue.line ? `–${issue.endLine}` : ""}
          </div>
        </div>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-[var(--text-dim)] transition-transform duration-200 flex-shrink-0",
            expanded && "rotate-180"
          )}
        />
      </div>

      {expanded && (
        <div
          className="px-3.5 pb-3.5 border-t pt-3"
          style={{ borderColor: cfg.border }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            {issue.explanation}
          </p>

          {issue.fix && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-[var(--text-dim)] uppercase tracking-wider font-semibold">
                  Fix
                </span>
                <Button
                  onClick={handleCopy}
                  variant="ghost"
                  size="xs"
                  className={cn(
                    "h-6 text-[10px] px-1.5 gap-1 hover:bg-muted/40",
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
              <pre className="text-xs font-mono bg-[var(--surface)] border border-[var(--border)] rounded-md p-2.5 overflow-x-auto text-[var(--text)] leading-relaxed whitespace-pre-wrap break-all">
                {issue.fix}
              </pre>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
