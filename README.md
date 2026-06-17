# Coderian 🚀

AI-powered code review tool using Google Gemini 2.5 Flash (free tier) built with Next.js and Monaco Editor.

Paste code, get instant feedback on bugs, security issues, and improvements.

---

## Features ✨

- **Animated Brand Logo**: Staggered path-drawing logo animation on page load, dynamically matching the active theme's accent color.
- **Dynamic VS Code Themes**: Choose from popular themes:
  - VS Code Dark (Default)
  - One Dark Pro
  - Dracula
  - Monokai
  - GitHub Light (Light mode)
- **Theme Cycling Shortcut**: Press the `d` / `D` key (or `ড` / `ঢ` on Bengali layouts) to cycle themes instantly when focus is outside the code editor.
- **Smart Select Triggers**:
  - Capitalized language select trigger showing proper names (e.g. JavaScript, Go).
  - Prepended icon guides on header dropdowns.
- **Bilingual Reviews**: Receive reviews and recommendations in **English** or **বাংলা** (Bengali).
- **Flexible UI Layout**:
  - Fluid code editor canvas powered by Monaco.
  - Collapsible findings sidebar, smoothly scrollable and responsive under all zoom levels.
  - Export reviews directly to **Markdown (.md)** and **PDF** formats.

---

## Setup ⚙️

This project is built and optimized exclusively for **Bun**.

### 1. Install dependencies
```bash
bun install
```

### 2. Add your Gemini API key
```bash
cp .env.local.example .env.local
```

Open `.env.local` and replace `your_gemini_api_key_here` with your API key.

> 💡 **Get a free API key:** [Google AI Studio](https://aistudio.google.com/app/apikey) (No credit card required)

### 3. Run Development Server
```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) inside your browser.

---

## Deploy to Vercel 🚀

```bash
bunx vercel
```

Add your `GEMINI_API_KEY` to the Vercel project environment variables.
