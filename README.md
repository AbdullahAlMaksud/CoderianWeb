# CodeReview Bot

AI-powered code review tool using Google Gemini 2.5 Flash (free tier).

Paste code, get instant feedback on bugs, security issues, and improvements.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Gemini API key
```bash
cp .env.local.example .env.local
```

Then open `.env.local` and replace `your_gemini_api_key_here` with your key.

**Get a free API key:** https://aistudio.google.com/app/apikey
(No credit card required)

### 3. Run
```bash
npm run dev
```

Open http://localhost:3000

## Free Tier Limits (Gemini 2.5 Flash)

- 10 requests/minute
- 250 requests/day
- No credit card needed

## Tech Stack

- **Next.js 15** — framework
- **Monaco Editor** — VS Code's editor in the browser
- **Google Gemini 2.5 Flash** — AI review engine
- **TypeScript** — type safety
- **Tailwind CSS** — styling

## Features

- Syntax-highlighted editor (Monaco)
- Bug, security, warning & suggestion detection
- Quality score (0–100)
- Inline fix suggestions with copy button
- 4 sample snippets to try instantly
- Language auto-detect or manual select

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add `GEMINI_API_KEY` in Vercel environment variables.
