# Coderian — Coding Practice and AI Code Review

Choose a small problem, write a solution, and ask for feedback in English or বাংলা. Coderian pairs a Monaco editor with a Gemini reviewer. In practice mode, the reviewer suggests an input to trace or a line to revisit. When reviewing your own code, it can also suggest a fix.

[![Bun](https://img.shields.io/badge/Bun-package_manager-14151a?style=for-the-badge&logo=bun)](https://bun.sh/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-0e7490?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Open the live workspace](https://coderian-review.vercel.app/#workspace)

---

## Table of Contents

- [About](#about)
- [Project Architecture](#project-architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Commands](#project-commands)
- [Environment and Deployment](#environment-and-deployment)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

---

## About

Start with **Add up the even numbers**, **Keep each value once**, or **Find the first unique letter**. Each exercise comes with a starter and example inputs and outputs. Try tracing one input by hand before asking for a review. To work on an existing snippet, open the workspace directly or load a sample.

Submitting a review sends the code to the server, which calls Gemini. The response appears alongside the editor so you can compare the feedback with your original submission, revise it, and try again.

## Project Architecture

```text
coderian-web/
├── src/app/                  # Next.js pages, styles, and site metadata
│   └── api/review/route.ts   # Validates submissions and returns review results
├── src/components/           # Exercise picker, review panel, PDF document, and UI controls
├── src/lib/                  # Exercises, sample code, Gemini integration, and Markdown export
├── src/types/review.ts       # Review results, findings, and language types
├── public/fonts/             # Embedded Bengali report font and its license
├── patches/                  # PDF layout and renderer fixes for Bengali text
├── .env.local.example        # Local environment template
└── bun.lock                  # Pinned dependencies
```

## Features

- **Exercise coaching.** Practice loops, sets, and string handling. Exercise reviews return hints and findings while leaving the implementation to you.
- **Code review.** Paste up to 20,000 characters. Choose automatic language detection or select JavaScript, TypeScript, Python, Go, Rust, Java, or C++.
- **Bilingual feedback.** Select English or বাংলা before submitting. Each review includes a score, summary, and findings with line references where available.
- **Downloadable reports.** Save a review as Markdown or PDF. The PDF embeds Noto Sans Bengali and preserves the logical order of Bengali text for copying.
- **Editor controls.** Choose from six editor themes or cycle through them with `D` or `ড` outside the editor. The page also has its own light and dark appearance switch.

## Tech Stack

| Area | Implementation |
| --- | --- |
| Web application | Next.js App Router, React, TypeScript |
| Editor and interface | Monaco Editor, Tailwind CSS, shadcn/ui select controls, Lucide icons, Lenis scrolling |
| Review service | Next.js route handler and Google Gemini 2.5 Flash |
| Report export | React PDF renderer for PDF and a text formatter for Markdown |
| Package management | Bun with a committed lockfile |

## Getting Started

Use Node.js 20.9 or later and Bun. To enable AI reviews, obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

```bash
git clone https://github.com/AbdullahAlMaksud/coderian-web.git
cd coderian-web
bun install --frozen-lockfile
```

Copy `.env.local.example` to `.env.local` and set your key there.

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

```bash
bun run dev
```

Open [localhost:3000](http://localhost:3000), select an exercise, write a few lines, choose a feedback language, and submit your code.

## Project Commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the local development server with hot reload. |
| `bunx --no-install tsc --noEmit` | Check TypeScript using the installed project compiler. |
| `bun run build` | Build the production application. |
| `bun run start` | Serve the production build locally. |

## Environment and Deployment

Keep `GEMINI_API_KEY` server-side. For a Vercel deployment, import this repository as a Next.js project, add the key to the intended environment, and deploy. The browser submits reviews to `POST /api/review`. Markdown and PDF downloads are generated in the browser from the returned review.

## Contributing

1. Create a branch for your change.
2. Run the TypeScript check and the production build.
3. If the review or export flow changed, submit a sample in both languages and inspect the downloaded reports. In the Bengali PDF, check a wrapped sentence containing words such as **শিক্ষার্থী** and **কৌতূহল**, then copy it into a text editor.
4. Open a pull request describing the change and how you verified it.

## License

The bundled Noto Sans Bengali font is distributed under the [SIL Open Font License](./public/fonts/noto-sans-bengali-OFL.txt). The repository does not currently specify a separate license for the application code.

## Contact

**Abdullah Al Maksud** · [Website](https://abdullahalmaksud.com/) · [GitHub](https://github.com/AbdullahAlMaksud)
