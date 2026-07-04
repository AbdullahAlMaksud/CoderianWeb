"use client"

import { useState, useCallback, useEffect } from "react"
import dynamic from "next/dynamic"
import type { ReviewResult, Language } from "@/types/review"
import { ReviewPanel } from "@/components/ReviewPanel"
import { AnimatedLogo } from "@/components/AnimatedLogo"
import { SAMPLE_SNIPPETS } from "@/lib/samples"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Sparkles, Languages, PanelRight, X, Code, LayoutTemplate, Palette, Globe } from "lucide-react"

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text-dim)",
        fontSize: 13,
        fontFamily: "monospace",
      }}
    >
      Loading editor…
    </div>
  ),
})

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "auto", label: "Auto detect" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "java", label: "Java" },
]

const THEMES = [
  { value: "vs-dark", label: "VS Code Dark", editorTheme: "vs-dark", isDark: true },
  { value: "one-dark", label: "One Dark Pro", editorTheme: "vs-dark", isDark: true },
  { value: "dracula", label: "Dracula", editorTheme: "vs-dark", isDark: true },
  { value: "monokai", label: "Monokai", editorTheme: "vs-dark", isDark: true },
  { value: "light", label: "GitHub Light", editorTheme: "vs", isDark: false },
]

export default function Home() {
  const [code, setCode] = useState(SAMPLE_SNIPPETS["SQL Injection"].code)
  const [language, setLanguage] = useState<Language>("javascript")
  const [result, setResult] = useState<ReviewResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [charCount, setCharCount] = useState(SAMPLE_SNIPPETS["SQL Injection"].code.length)
  const [feedbackLang, setFeedbackLang] = useState<"en" | "bn">("en")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [theme, setTheme] = useState("vs-dark")

  const cycleTheme = useCallback(() => {
    setTheme((prev) => {
      const idx = THEMES.findIndex((t) => t.value === prev)
      const nextIdx = (idx + 1) % THEMES.length
      return THEMES[nextIdx].value
    })
  }, [])

  // Sync theme with localStorage & document attributes
  useEffect(() => {
    const saved = localStorage.getItem("code-review-theme")
    if (saved && THEMES.some(t => t.value === saved)) {
      setTheme(saved)
    }
  }, [])

  useEffect(() => {
    const selectedThemeObj = THEMES.find(t => t.value === theme) || THEMES[0]
    document.documentElement.setAttribute("data-theme", theme)
    if (selectedThemeObj.isDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
    localStorage.setItem("code-review-theme", theme)
  }, [theme])

  // Listen for 'd' / 'D' / 'ড' / 'ঢ' key to cycle theme
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === "d" || key === "ড" || key === "ঢ" || e.code === "KeyD") {
        const active = document.activeElement
        if (active) {
          const tagName = active.tagName.toLowerCase()
          if (
            tagName === "input" ||
            tagName === "textarea" ||
            active.hasAttribute("contenteditable") ||
            active.closest(".monaco-editor")
          ) {
            return
          }
        }
        cycleTheme()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [cycleTheme])

  const handleReview = useCallback(async () => {
    if (!code.trim() || loading) return
    setLoading(true)
    setError(null)
    setSidebarOpen(true) // Automatically open the sidebar to show reviews

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, feedbackLanguage: feedbackLang }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Review failed")
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }, [code, language, feedbackLang, loading])

  const handleCodeChange = (value: string | undefined) => {
    const v = value ?? ""
    setCode(v)
    setCharCount(v.length)
  }

  const handleSample = (name: string) => {
    const s = SAMPLE_SNIPPETS[name]
    setCode(s.code)
    setLanguage(s.language as Language)
    setCharCount(s.code.length)
    setResult(null)
    setError(null)
  }

  const monacoLang =
    language === "auto"
      ? "javascript"
      : language === "cpp"
        ? "cpp"
        : language

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
      style={{ "--sidebar-width": "520px" } as React.CSSProperties}
    >
      <div style={{ height: "100vh", display: "flex", width: "100vw", overflow: "hidden", flexDirection: "column" }}>

        {/* Top Header - Configuration Controls */}
        <header
          style={{
            height: 64,
            borderBottom: "0px solid var(--border)",
            display: "flex",
            alignItems: "center",
            padding: "0 1px",
            gap: 16,
            flexShrink: 0,
          }}
          className="bg-[var(--surface)]"
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AnimatedLogo size={22} />
            <span style={{ fontWeight: 600, fontSize: 14, color: "var(--text)" }} className="hidden sm:inline">
              Coderian
            </span>
          </div>

          <Separator orientation="vertical" className="h-4 bg-[var(--border)] hidden sm:block" />

          {/* Config Controls */}
          <div className="flex items-center gap-4 flex-1">
            {/* Code Language Dropdown */}
            <div className="flex items-center gap-1.5">
              <Select value={language} onValueChange={(val) => setLanguage(val as Language)}>
                <SelectTrigger className="h-8 text-xs rounded-md bg-primary-foreground w-fit flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Select Language">
                    {LANGUAGES.find((l) => l.value === language)?.label || "Select Language"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-primary-foreground rounded-md border-0 focus:ring-0 focus:outline-none">
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Feedback Language Selector */}
            <div className="flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <div className="flex bg-[var(--surface2)] p-0.5 rounded-lg border border-[var(--border)] h-8">
                <button
                  type="button"
                  onClick={() => setFeedbackLang("en")}
                  className={`text-[11px] px-3.5 rounded-md font-medium transition-all ${feedbackLang === "en"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setFeedbackLang("bn")}
                  className={`text-[11px] px-3.5 rounded-md font-medium transition-all ${feedbackLang === "bn"
                    ? "bg-[var(--accent)] text-white shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                >
                  বাংলা
                </button>
              </div>
            </div>

            {/* Sample Selector Dropdown */}
            <div className="hidden md:flex items-center gap-1.5">
              <LayoutTemplate className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <Select onValueChange={(val) => handleSample(val as string)}>
                <SelectTrigger className="h-8 bg-[var(--surface2)] text-xs border border-[var(--border)] w-[170px] text-muted-foreground flex items-center gap-1.5">
                  <SelectValue placeholder="Select Sample Code" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(SAMPLE_SNIPPETS).map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Theme Selector Dropdown */}
            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <Select value={theme} onValueChange={(val) => val && setTheme(val)}>
                <SelectTrigger className="h-8 bg-[var(--surface2)] text-xs border border-[var(--border)] w-[140px] text-muted-foreground flex items-center gap-1.5">
                  <SelectValue placeholder="Select Theme">
                    {THEMES.find((t) => t.value === theme)?.label || "Select Theme"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {THEMES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Toggle Sidebar Button */}
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-[var(--text-muted)] hover:text-[var(--text)] h-8 w-8 ml-auto"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <PanelRight className="w-4.5 h-4.5" />
            <span className="sr-only">Toggle Sidebar</span>
          </Button>
        </header>

        {/* Workspace Layout Container */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden", position: "relative" }} className="w-full">

          {/* Main Code Editor Panel */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
            <div
              style={{
                height: 40,
                borderBottom: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                gap: 12,
                flexShrink: 0,
              }}
              className="bg-[var(--bg)]"
            >
              <span className="text-[11px] text-[var(--text-dim)] uppercase tracking-wider font-semibold">
                Source Code Editor
              </span>
              <div style={{ flex: 1 }} />
              <span className="text-[11px] text-[var(--text-dim)]">
                {charCount.toLocaleString()} characters
              </span>
            </div>

            {/* Monaco Container */}
            <div style={{ flex: 1, overflow: "hidden" }}>
              <MonacoEditor
                height="100%"
                language={monacoLang}
                value={code}
                onChange={handleCodeChange}
                theme={THEMES.find((t) => t.value === theme)?.editorTheme || "vs-dark"}
                options={{
                  fontSize: 13,
                  lineHeight: 22,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  fontLigatures: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  renderLineHighlight: "gutter",
                  overviewRulerLanes: 0,
                  hideCursorInOverviewRuler: true,
                  padding: { top: 16, bottom: 16 },
                  smoothScrolling: true,
                  cursorBlinking: "smooth",
                  wordWrap: "on",
                  tabSize: 2,
                  automaticLayout: true, // Auto recalculate size on sidebar collapse/expand
                }}
              />
            </div>

            {/* Bottom Actions Trigger */}
            <div
              style={{
                height: 52,
                borderTop: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                gap: 12,
                flexShrink: 0,
              }}
              className="bg-[var(--surface)]"
            >
              <Button
                onClick={handleReview}
                disabled={loading || !code.trim()}
                size="lg"
                className="h-9 bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white font-semibold flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <LoadingDots />
                    Reviewing…
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 1l1.5 4.5H13l-3.75 2.75 1.5 4.5L7 10l-3.75 2.75 1.5-4.5L1 5.5h4.5L7 1z" fill="currentColor" />
                    </svg>
                    Review with Gemini
                  </>
                )}
              </Button>

              {result && !loading && (
                <Button
                  onClick={() => { setResult(null); setError(null) }}
                  variant="outline"
                  size="sm"
                  className="text-xs text-muted-foreground border-border hover:bg-muted/40"
                >
                  Clear
                </Button>
              )}

              {error && (
                <span style={{ fontSize: 12, color: "var(--danger)", flex: 1 }}>
                  ⚠ {error}
                </span>
              )}
            </div>
          </div>

          <Sidebar side="right" className="border-l border-[var(--border)] bg-[var(--surface)]">
            <SidebarHeader className="h-[40px] px-4 border-b border-[var(--border)] flex flex-row items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                Review Findings
              </span>
              <Button
                variant="ghost"
                size="xs"
                className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="w-4 h-4" />
                <span className="sr-only">Close Sidebar</span>
              </Button>
            </SidebarHeader>
            <div className="flex-1 overflow-y-auto">
              {result ? (
                <ReviewPanel result={result} />
              ) : (
                <EmptyState loading={loading} />
              )}
            </div>
            <SidebarFooter className="p-3 border-t border-[var(--border)] text-[10px] text-[var(--text-dim)] text-center">
              AI Code Reviewer © 2026
            </SidebarFooter>
          </Sidebar>

        </div>
      </div>
    </SidebarProvider>
  )
}

function EmptyState({ loading }: { loading: boolean }) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
        gap: 16,
        color: "var(--text-dim)",
      }}
      className="h-full"
    >
      {loading ? (
        <>
          <div style={{ fontSize: 32 }}>
            <PulsingRing />
          </div>
          <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
            Gemini is reviewing your code…
          </div>
        </>
      ) : (
        <>
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" opacity={0.4}>
            <rect x="6" y="10" width="32" height="28" rx="4" stroke="currentColor" strokeWidth="1.5" />
            <path d="M14 18l-4 4 4 4M30 18l4 4-4 4M24 14l-4 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 6 }}>
              Paste your code and click Review
            </div>
            <div style={{ fontSize: 12 }}>
              Powered by Gemini 2.5 Flash
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function LoadingDots() {
  return (
    <span style={{ display: "flex", gap: 3, alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 4,
            height: 4,
            borderRadius: "50%",
            background: "currentColor",
            animation: `bounce 1s ease-in-out ${i * 0.15}s infinite`,
            display: "inline-block",
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); opacity: 0.5; }
          50% { transform: translateY(-3px); opacity: 1; }
        }
      `}</style>
    </span>
  )
}

function PulsingRing() {
  return (
    <div style={{ position: "relative", width: 48, height: 48 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          border: "2px solid var(--accent)",
          animation: "pulse-ring 1.5s ease-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 8,
          borderRadius: "50%",
          background: "var(--accent-dim)",
          border: "1px solid var(--accent)",
        }}
      />
      <style>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.4); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
