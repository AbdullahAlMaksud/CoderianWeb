import { GoogleGenerativeAI, GoogleGenerativeAIFetchError } from "@google/generative-ai"
import type { CodingExercise } from "@/lib/exercises"
import type { ReviewResult, Language } from "@/types/review"

const SYSTEM_PROMPT = `You are an expert code reviewer. Analyze the provided code and return ONLY a valid JSON object — no markdown, no prose, no code fences.

The JSON must follow this exact shape:
{
  "score": <integer 0-100>,
  "summary": "<one sentence overall assessment>",
  "language": "<detected language name>",
  "issues": [
    {
      "line": <integer, first affected line>,
      "endLine": <integer, optional last affected line>,
      "severity": "<danger|warning|info|success>",
      "title": "<short title, max 8 words>",
      "explanation": "<plain English explanation, 1-3 sentences>",
      "fix": "<corrected code snippet if applicable, otherwise omit>"
    }
  ]
}

Severity guide:
- danger  → security vulnerabilities, bugs that will crash or corrupt (SQL injection, XSS, null dereference, race condition)
- warning → code smells, missing error handling, performance issues, deprecated APIs
- info    → style, readability, minor improvements
- success → explicitly call out things done well (at least 1 if code has merit)

Score guide:
- 90-100: production-ready, clean
- 70-89:  good with minor issues
- 50-69:  functional but needs work
- 30-49:  significant problems
- 0-29:   serious bugs or security holes

Always include at least one "success" issue if the code has any redeeming qualities.
Limit to 8 issues maximum. Focus on the most impactful ones.
Return ONLY the JSON object. Nothing else.`

const PRACTICE_GUIDANCE = `
For a practice exercise, respond as a patient programming tutor. Compare the learner’s attempt with the exercise requirements. Trace representative inputs mentally and never claim to have executed the code.
Start with what the learner has understood, when there is evidence of it. If the attempt is unfinished or has a mistake, point to one concrete input or line and give a small next step they can try. If it works, suggest an edge case to check or explain why the approach works.
Score the attempt against the exercise requirements. Use at most three findings and keep explanations short and plain. Give hints and questions in the explanations. Omit the fix field and do not provide a complete solution.`

export async function reviewCode(
  code: string,
  language: Language = "auto",
  feedbackLanguage: "en" | "bn" = "en",
  exercise?: CodingExercise
): Promise<ReviewResult> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in environment variables")
  }

  const genAI = new GoogleGenerativeAI(apiKey)

  let systemInstruction = SYSTEM_PROMPT
  if (exercise) systemInstruction += "\n\n" + PRACTICE_GUIDANCE
  if (feedbackLanguage === "bn") {
    systemInstruction += "\n\nImportant: You MUST write the 'summary', 'title', and 'explanation' fields in Bengali (বাংলা). Keep programming keywords, code syntax, line references, and technical terms in English when appropriate, but all narrative explanations and descriptions must be in natural, grammatically correct Bengali."
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: systemInstruction,
  })

  const langHint =
    language !== "auto" ? `Language: ${language}\n\n` : ""
  const exerciseBrief = exercise
    ? [
        "Practice exercise: " + exercise.title,
        exercise.task,
        ...exercise.cases.map(({ call, expected }) => call + " should return " + expected),
        "",
        "",
      ].join("\n")
    : ""
  const prompt = `${langHint}${exerciseBrief}Code to review:\n\`\`\`\n${code}\n\`\`\``

  const result = await model.generateContent(prompt).catch(async (error: unknown) => {
    if (!(error instanceof GoogleGenerativeAIFetchError) || error.status !== 503) throw error
    await new Promise((resolve) => setTimeout(resolve, 750))
    return model.generateContent(prompt)
  })
  const text = result.response.text()

  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim()

  const parsed: ReviewResult = JSON.parse(cleaned)
  if (!exercise) return parsed
  return { ...parsed, issues: parsed.issues.map(({ fix: _fix, ...finding }) => finding) }
}
