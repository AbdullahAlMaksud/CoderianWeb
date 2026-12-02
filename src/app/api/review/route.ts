import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAIFetchError } from "@google/generative-ai"
import { CODING_EXERCISES } from "@/lib/exercises"
import { reviewCode } from "@/lib/gemini"
import type { Language } from "@/types/review"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { code, language, feedbackLanguage, exerciseId } = body as {
      code: string
      language: Language
      feedbackLanguage?: "en" | "bn"
      exerciseId?: string
    }

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid `code` field" },
        { status: 400 }
      )
    }

    if (code.trim().length < 5) {
      return NextResponse.json(
        { error: "Code is too short to review" },
        { status: 400 }
      )
    }

    if (code.length > 20000) {
      return NextResponse.json(
        { error: "Code is too long (max 20,000 characters)" },
        { status: 400 }
      )
    }

    const exercise = CODING_EXERCISES.find(({ id }) => id === exerciseId)
    const result = await reviewCode(code, language ?? "auto", feedbackLanguage ?? "en", exercise)
    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof GoogleGenerativeAIFetchError) {
      if (err.status === 429) {
        return NextResponse.json({ error: "Gemini's request limit has been reached. Try again in a moment." }, { status: 429 })
      }
      return NextResponse.json(
        { error: err.status === 503 ? "Gemini is busy right now. Try your review again in a moment." : "Gemini could not complete this review. Try again." },
        { status: err.status === 503 ? 503 : 502 }
      )
    }

    const message =
      err instanceof Error ? err.message : "Unknown error occurred"

    if (message.includes("GEMINI_API_KEY")) {
      return NextResponse.json(
        { error: "API key not configured. Add GEMINI_API_KEY to .env.local" },
        { status: 500 }
      )
    }

    if (message.includes("JSON")) {
      return NextResponse.json(
        { error: "Failed to parse AI response. Please try again." },
        { status: 500 }
      )
    }

    return NextResponse.json({ error: "Could not complete the review. Try again." }, { status: 500 })
  }
}
