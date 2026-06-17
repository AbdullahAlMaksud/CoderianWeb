import type { Metadata } from "next"
import "./globals.css"
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip"

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  metadataBase: new URL("https://coderian-web.vercel.app"),
  title: "Coderian — AI-powered code review",
  description: "Paste your code, get instant AI feedback and code optimization tips powered by Gemini 2.5 Flash.",
  keywords: [
    "code review",
    "AI code reviewer",
    "Gemini 2.5 Flash",
    "Next.js",
    "Monaco Editor",
    "static analysis",
    "bugs detector",
    "security vulnerabilities",
    "clean code"
  ],
  authors: [{ name: "Abdullah Al Maksud", url: "https://github.com/AbdullahAlMaksud" }],
  openGraph: {
    title: "Coderian — AI-powered code review",
    description: "Paste your code, get instant AI feedback and code optimization tips powered by Gemini 2.5 Flash.",
    url: "https://coderian-web.vercel.app",
    siteName: "Coderian",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 1200,
        alt: "Coderian Logo Preview"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Coderian — AI-powered code review",
    description: "Paste your code, get instant AI feedback and code optimization tips powered by Gemini 2.5 Flash.",
    images: ["/opengraph-image.png"]
  },
  robots: {
    index: true,
    follow: true
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={cn("dark", "font-sans", geist.variable)}>
      <body>
        <TooltipProvider>
          {children}
        </TooltipProvider>
      </body>
    </html>
  )
}
