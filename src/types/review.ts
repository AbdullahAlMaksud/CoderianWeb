export type Severity = "danger" | "warning" | "info" | "success"

export interface Issue {
  line: number
  endLine?: number
  severity: Severity
  title: string
  explanation: string
  fix?: string
}

export interface ReviewResult {
  score: number
  summary: string
  issues: Issue[]
  language: string
}

export type Language =
  | "javascript"
  | "typescript"
  | "python"
  | "go"
  | "rust"
  | "java"
  | "cpp"
  | "auto"
