"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { ChevronDown, Code2, CornerDownRight, GitPullRequest, LoaderCircle, MessageSquare, Moon, Send, Sun } from "lucide-react"
import { AnimatedLogo } from "@/components/AnimatedLogo"
import { ExerciseBrief, PracticeExercises } from "@/components/PracticeExercises"
import { ReviewPanel } from "@/components/ReviewPanel"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { CodingExercise } from "@/lib/exercises"
import { SAMPLE_SNIPPETS } from "@/lib/samples"
import type { Language, ReviewResult } from "@/types/review"

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => <div className="editor-loading" role="status">Loading editor…</div>,
})

const EXAMPLE_CODE = [
  "const average = (values) => {",
  "  const total = values.reduce((sum, n) => sum + n, 0);",
  "  return total / values.length;",
  "};",
].join("\n")

const LANGUAGES: Record<Language, string> = {
  auto: "Auto detect",
  javascript: "JavaScript",
  typescript: "TypeScript",
  python: "Python",
  go: "Go",
  rust: "Rust",
  java: "Java",
  cpp: "C++",
}

const EDITOR_THEMES = {
  paper: "Paper",
  "vs-dark": "VS Code Dark",
  "one-dark": "One Dark Pro",
  dracula: "Dracula",
  monokai: "Monokai",
  light: "GitHub Light",
}

type EditorTheme = keyof typeof EDITOR_THEMES
type FeedbackLanguage = "en" | "bn"
type ReviewReply = { status: "loading" } | { status: "success"; result: ReviewResult } | { status: "error"; error: string }
type ReviewTurn = {
  id: number
  code: string
  language: Language
  feedbackLanguage: FeedbackLanguage
  exerciseTitle?: string
  reply: ReviewReply
}

const EDITOR_THEME_NAMES = Object.keys(EDITOR_THEMES) as EditorTheme[]
const LANGUAGE_OPTIONS = Object.entries(LANGUAGES).map(([value, label]) => ({ value, label }))
const SAMPLE_OPTIONS = [
  { value: "average.js", label: "Average" },
  ...Object.keys(SAMPLE_SNIPPETS).map((name) => ({ value: name, label: name })),
]
const THEME_OPTIONS = EDITOR_THEME_NAMES.map((value) => ({ value, label: EDITOR_THEMES[value] }))
const MAX_CODE_LENGTH = 20_000
const SOURCE_URL = "https://github.com/AbdullahAlMaksud/coderian-web"

function defineEditorThemes(monaco: typeof import("monaco-editor")) {
  const palettes = {
    paper: { base: "vs", background: "#fcfcfa", gutter: "#898782", foreground: "191917", keyword: "3c448d", string: "446625", number: "88531e", comment: "66655f" },
    light: { base: "vs", background: "#ffffff", gutter: "#787d82", foreground: "24292f", keyword: "cf222e", string: "0a3069", number: "0550ae", comment: "6e7781" },
    "one-dark": { base: "vs-dark", background: "#282c34", gutter: "#8891a0", foreground: "abb2bf", keyword: "c678dd", string: "98c379", number: "d19a66", comment: "8993a4" },
    dracula: { base: "vs-dark", background: "#282a36", gutter: "#8b97bb", foreground: "f8f8f2", keyword: "ff79c6", string: "f1fa8c", number: "bd93f9", comment: "96a1c2" },
    monokai: { base: "vs-dark", background: "#272822", gutter: "#a29e8b", foreground: "f8f8f2", keyword: "f92672", string: "e6db74", number: "ae81ff", comment: "a29e8b" },
  } as const

  for (const [name, palette] of Object.entries(palettes)) {
    monaco.editor.defineTheme(name, {
      base: palette.base,
      inherit: true,
      rules: [
        { token: "", foreground: palette.foreground },
        { token: "keyword", foreground: palette.keyword },
        { token: "string", foreground: palette.string },
        { token: "number", foreground: palette.number },
        { token: "comment", foreground: palette.comment, fontStyle: "italic" },
      ],
      colors: {
        "editor.background": palette.background,
        "editorGutter.background": palette.background,
        "editorLineNumber.foreground": palette.gutter,
      },
    })
  }
}

export default function Home() {
  const [code, setCode] = useState("")
  const [language, setLanguage] = useState<Language>("auto")
  const [sample, setSample] = useState("")
  const [activeExercise, setActiveExercise] = useState<CodingExercise | null>(null)
  const [feedbackLanguage, setFeedbackLanguage] = useState<FeedbackLanguage>("en")
  const [editorTheme, setEditorTheme] = useState<EditorTheme | null>(null)
  const [appearance, setAppearance] = useState<"light" | "dark">("light")
  const [turns, setTurns] = useState<ReviewTurn[]>([])
  const [reviewing, setReviewing] = useState(false)
  const requestId = useRef(0)
  const pending = useRef(false)
  const thread = useRef<HTMLDivElement>(null)
  const threadPanel = useRef<HTMLElement>(null)

  const activeEditorTheme = editorTheme ?? (appearance === "dark" ? "vs-dark" : "paper")
  const invalidLength = code.length > MAX_CODE_LENGTH
  const canReview = !reviewing && code.trim().length >= 5 && !invalidLength

  useEffect(() => {
    if (localStorage.getItem("coderian-appearance") === "dark") {
      setAppearance("dark")
      document.documentElement.dataset.appearance = "dark"
    }
    const savedTheme = localStorage.getItem("code-review-theme")
    if (savedTheme && EDITOR_THEME_NAMES.includes(savedTheme as EditorTheme)) {
      setEditorTheme(savedTheme as EditorTheme)
    }
  }, [])

  function changeEditorTheme(theme: EditorTheme) {
    setEditorTheme(theme)
    localStorage.setItem("code-review-theme", theme)
  }

  function toggleAppearance() {
    const nextAppearance = appearance === "light" ? "dark" : "light"
    setAppearance(nextAppearance)
    document.documentElement.dataset.appearance = nextAppearance
    localStorage.setItem("coderian-appearance", nextAppearance)
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat || event.isComposing || event.defaultPrevented) return
      if (!["d", "ড", "ঢ"].includes(event.key.toLowerCase()) && event.code !== "KeyD") return
      const target = event.target
      if (target instanceof Element && target.closest("input, textarea, [role=combobox], [role=listbox], [contenteditable], .monaco-editor")) return
      const nextIndex = (EDITOR_THEME_NAMES.indexOf(activeEditorTheme) + 1) % EDITOR_THEME_NAMES.length
      changeEditorTheme(EDITOR_THEME_NAMES[nextIndex])
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeEditorTheme])

  useEffect(() => {
    const newest = thread.current?.lastElementChild
    if (newest instanceof HTMLElement && thread.current) thread.current.scrollTop = newest.offsetTop - 22
  }, [turns])

  function loadExample() {
    setActiveExercise(null)
    setSample("average.js")
    setCode(EXAMPLE_CODE)
    setLanguage("javascript")
  }

  function loadSample(name: string) {
    if (name === "average.js") {
      loadExample()
      return
    }
    const snippet = SAMPLE_SNIPPETS[name]
    if (!snippet) return
    setActiveExercise(null)
    setSample(name)
    setCode(snippet.code)
    setLanguage(snippet.language as Language)
  }

  function loadExerciseStarter(exercise: CodingExercise) {
    setCode(exercise.starter)
    setLanguage("javascript")
  }

  function openExercise(exercise: CodingExercise) {
    if (!code.trim() || code === activeExercise?.starter) loadExerciseStarter(exercise)
    setActiveExercise(exercise)
    setSample("")
  }

  async function handleReview() {
    if (!canReview || pending.current) return
    pending.current = true
    const id = ++requestId.current
    setReviewing(true)
    setTurns((history) => [...history, {
      id, code, language, feedbackLanguage, exerciseTitle: activeExercise?.title, reply: { status: "loading" },
    }])

    if (window.matchMedia("(max-width: 780px)").matches) {
      threadPanel.current?.focus({ preventScroll: true })
      threadPanel.current?.scrollIntoView({ block: "start" })
    }

    let reply: ReviewReply
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, feedbackLanguage, exerciseId: activeExercise?.id }),
      })
      if (!response.ok) {
        const problem = await response.json().catch(() => null)
        throw new Error(problem?.error || "Review failed. Try again.")
      }
      const data: ReviewResult = await response.json()
      reply = { status: "success", result: data }
    } catch (error) {
      reply = { status: "error", error: error instanceof Error ? error.message : "Review failed. Try again." }
    }

    setTurns((history) => history.map((turn) => turn.id === id ? { ...turn, reply } : turn))
    pending.current = false
    setReviewing(false)
  }

  return (
    <>
      <header className="site-header" id="top">
        <div className="site-width masthead">
          <a className="wordmark" href="#top" aria-label="Coderian home">
            <span className="brand-mark" aria-hidden="true"><AnimatedLogo size={24} /></span>
            Coderian
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            <a className="nav-exercises" href="#practice">Exercises</a>
            <a href="#workspace">Workspace</a>
            <a href={SOURCE_URL} target="_blank" rel="noreferrer">GitHub</a>
            <button type="button" className="appearance-button" onClick={toggleAppearance}
              aria-label={appearance === "light" ? "Switch to dark appearance" : "Switch to light appearance"}
              title={appearance === "light" ? "Dark appearance" : "Light appearance"}>
              {appearance === "light" ? <Moon size={17} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <section className="site-width introduction" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span aria-hidden="true" /> Code practice with AI feedback</p>
            <h1 id="hero-title">Get better at<br />writing code<span className="hero-period">.</span></h1>
            <p className="hero-description">Pick a small problem and write your own solution. Walk through a few inputs, then ask Gemini where to look if you get stuck.</p>
            <div className="hero-actions">
              <a className="primary-action" href="#practice"><Code2 size={17} aria-hidden="true" /> Choose an exercise</a>
              <a className="text-action" href="#workspace" onClick={() => setActiveExercise(null)}>Review your own code</a>
            </div>
          </div>
          <ExampleReview onTryExample={loadExample} />
        </section>

        <PracticeExercises selectedId={activeExercise?.id} onSelect={openExercise} />

        <section className="workspace-shell" id="workspace" aria-labelledby="workspace-title" tabIndex={-1}>
          <div className="workspace-heading">
            <div className="site-width workspace-heading-inner">
              <h2 id="workspace-title">Review workspace</h2>
              <span className="workspace-engine"><span aria-hidden="true" /> Powered by Gemini</span>
            </div>
          </div>

          {activeExercise && (
            <ExerciseBrief exercise={activeExercise}
              showStarterAction={code !== activeExercise.starter}
              onLoadStarter={() => loadExerciseStarter(activeExercise)}
              onLeave={() => setActiveExercise(null)} />
          )}

          <div className="site-width workspace">
            <section className="workspace-panel source-panel" aria-labelledby="source-title">
              <div className="panel-heading">
                <h3 id="source-title"><Code2 size={18} aria-hidden="true" /> Source code</h3>
                <span className="code-count" id="code-count" data-invalid={invalidLength}>{code.length.toLocaleString("en-US")} / 20,000</span>
              </div>
              <div className="editor-toolbar">
                <EditorSelect id="source-language" label="Language" items={LANGUAGE_OPTIONS} value={language}
                  onChange={(value) => setLanguage(value as Language)} />
                <EditorSelect id="source-sample" label="Sample" items={SAMPLE_OPTIONS} value={sample || null}
                  placeholder="Choose sample" onChange={loadSample} />
                <EditorSelect id="source-theme" label="Editor theme" items={THEME_OPTIONS} value={activeEditorTheme}
                  title="Press D outside the editor to cycle themes" onChange={(value) => changeEditorTheme(value as EditorTheme)} />
              </div>
              <div className="editor-container" data-lenis-prevent>
                <MonacoEditor
                  height="100%"
                  language={language === "auto" ? "javascript" : language}
                  value={code}
                  onChange={(value) => { setCode(value ?? ""); setSample("") }}
                  theme={activeEditorTheme}
                  beforeMount={defineEditorThemes}
                  options={{
                    ariaLabel: "Code to review",
                    placeholder: "Write your solution or paste code for review…",
                    fontSize: 14,
                    lineHeight: 23,
                    fontFamily: "Consolas, 'SFMono-Regular', monospace",
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    renderLineHighlight: "gutter",
                    scrollbar: {
                      verticalScrollbarSize: 6,
                      horizontalScrollbarSize: 6,
                    },
                    overviewRulerLanes: 0,
                    padding: { top: 18, bottom: 18 },
                    wordWrap: "on",
                    tabSize: 2,
                    automaticLayout: true,
                  }}
                />
              </div>
              <div className="editor-actions">
                <fieldset className="feedback-languages">
                  <legend className="sr-only">Review language</legend>
                  <button type="button" aria-pressed={feedbackLanguage === "en"} onClick={() => setFeedbackLanguage("en")}>English</button>
                  <button type="button" lang="bn" aria-pressed={feedbackLanguage === "bn"} onClick={() => setFeedbackLanguage("bn")}>বাংলা</button>
                </fieldset>
                <button type="button" className="primary-action" disabled={!canReview} onClick={handleReview}>
                  {reviewing ? <LoaderCircle className="loading-icon" size={16} aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                  {reviewing ? "Reviewing…" : activeExercise ? "Ask for feedback" : "Review code"}
                </button>
              </div>
              <p className="editor-note" data-invalid={invalidLength} aria-live="polite">
                {invalidLength ? "Code exceeds the 20,000-character limit." : code.length > 0 && code.trim().length < 5 ? "Enter at least five characters to start a review." : "Your code is sent to Gemini when you submit."}
              </p>
            </section>

            <section ref={threadPanel} className="workspace-panel thread-panel" aria-labelledby="thread-title" tabIndex={-1}>
              <div className="panel-heading">
                <h3 id="thread-title"><MessageSquare size={17} aria-hidden="true" /> Review thread</h3>
                {turns.length > 0 && (
                  <button type="button" className="text-action reset-thread" disabled={reviewing} onClick={() => setTurns([])}>Clear thread</button>
                )}
              </div>
              <div className="thread-feed" ref={thread} data-lenis-prevent>
                {turns.length === 0 ? (
                  <div className="thread-empty">
                    <div className="empty-mark" aria-hidden="true"><GitPullRequest size={24} strokeWidth={1.4} /></div>
                    <h4>{activeExercise ? "What have you tried so far?" : "Ready to review your code"}</h4>
                    <p>{activeExercise ? "Share your attempt to get a hint and a case worth checking." : "Submit a snippet to see what’s working, what could break, and what you can change."}</p>
                  </div>
                ) : turns.map(({ id, code: submittedCode, language: submittedLanguage, feedbackLanguage: responseLanguage, exerciseTitle, reply }) => (
                  <article key={id} className="review-turn" aria-label={"Review " + id}>
                    <details className="submitted-code">
                      <summary><Code2 size={15} aria-hidden="true" /><span>{exerciseTitle ?? LANGUAGES[submittedLanguage] + " snippet"}</span><ChevronDown size={14} aria-hidden="true" /></summary>
                      <pre data-lenis-prevent><code>{submittedCode}</code></pre>
                    </details>
                    <div className="review-reply">
                      <p className="reply-label"><span aria-hidden="true"><AnimatedLogo size={17} /></span> Coderian</p>
                      {reply.status === "loading" && <p className="reply-state" role="status"><LoaderCircle size={16} className="loading-icon" aria-hidden="true" /> Reviewing your code…</p>}
                      {reply.status === "error" && <p className="reply-state" role="alert">{reply.error}</p>}
                      {reply.status === "success" && <ReviewPanel result={reply.result} narrativeLanguage={responseLanguage} reviewNumber={id} />}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>

      <footer className="site-width site-footer">
        <a className="wordmark footer-wordmark" href="#top">Coderian</a>
        <a className="text-action" href="https://abdullahalmaksud.com/" target="_blank" rel="noreferrer">By Abdullah Al Maksud</a>
      </footer>
    </>
  )
}

interface EditorSelectProps {
  id: string
  label: string
  value: string | null
  items: { value: string; label: string }[]
  onChange: (value: string) => void
  placeholder?: string
  title?: string
}

function EditorSelect({ id, label, value, items, onChange, placeholder, title }: EditorSelectProps) {
  return (
    <div className="editor-select">
      <label id={id + "-label"} htmlFor={id}>{label}</label>
      <Select items={items} value={value} onValueChange={(next) => next !== null && onChange(next)} modal={false}>
        <SelectTrigger id={id} title={title} aria-labelledby={id + "-label"} className="editor-select-trigger">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent align="start" alignItemWithTrigger={false} className="editor-select-menu" data-lenis-prevent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="editor-select-option">{item.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function ExampleReview({ onTryExample }: { onTryExample: () => void }) {
  return (
    <figure className="example-review">
      <figcaption><span><GitPullRequest size={15} aria-hidden="true" /> Example review</span><span>JavaScript</span></figcaption>
      <div className="example-code" aria-label="Example JavaScript">
        <div className="example-file"><Code2 size={14} aria-hidden="true" /> average.js</div>
        <ol>
          <li><code><span>const</span> average = (values) =&gt; {"{"}</code></li>
          <li><code>  <span>const</span> total = values.reduce((sum, n) =&gt; sum + n, 0);</code></li>
          <li className="marked-line"><code>  <span>return</span> total / values.length;</code></li>
          <li><code>{"};"}</code></li>
        </ol>
      </div>
      <div className="example-finding">
        <span className="example-marker" aria-hidden="true"><CornerDownRight size={19} strokeWidth={1.45} /></span>
        <div>
          <p className="example-meta">Line 3 <span aria-hidden="true">·</span> Warning</p>
          <p className="example-title">What if the array is empty?</p>
          <p className="example-detail">With no values, this line divides 0 by 0. Decide what the function should return when there’s nothing to average.</p>
        </div>
      </div>
      <div className="example-bottom"><a className="text-action" href="#workspace" onClick={onTryExample}>Try this example in the editor</a></div>
    </figure>
  )
}
