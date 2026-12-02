import type { Metadata } from "next"
import { Inter, JetBrains_Mono, Newsreader, Playfair_Display } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-display" })
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-editorial" })
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" })

const title = "Coderian — AI-powered code review"
const description = "Review code with Gemini and get line-by-line findings and suggested fixes in English or Bengali."
const siteUrl = new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || "coderian-web.vercel.app"}`)

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  keywords: ["code review", "AI code reviewer", "Gemini 2.5 Flash", "Next.js", "Monaco Editor", "clean code"],
  authors: [{ name: "Abdullah Al Maksud", url: "https://github.com/AbdullahAlMaksud" }],
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "Coderian",
    locale: "en_US",
    type: "website",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 1200, alt: "Coderian Logo Preview" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={ [inter.variable, playfair.variable, newsreader.variable, jetbrains.variable].join(" ") }>
      <body>{children}</body>
    </html>
  )
}
