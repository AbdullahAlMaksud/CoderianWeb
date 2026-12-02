import type { Metadata } from "next"
import { Inter, JetBrains_Mono, Newsreader, Playfair_Display } from "next/font/google"
import { SmoothScroll } from "@/components/SmoothScroll"
import { siteDescription, siteTitle, siteUrl } from "@/lib/site"
import "lenis/dist/lenis.css"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-display" })
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-editorial" })
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" })

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: siteTitle,
  description: siteDescription,
  applicationName: "Coderian",
  alternates: { canonical: siteUrl },
  authors: [{ name: "Abdullah Al Maksud", url: "https://github.com/AbdullahAlMaksud" }],
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "Coderian",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [{ url: "/opengraph-image.png", alt: "Coderian coding exercises and AI feedback" }],
  },
  robots: { index: true, follow: true },
}

const webApp = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Coderian",
  url: siteUrl.href,
  description: siteDescription,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={[inter.variable, playfair.variable, newsreader.variable, jetbrains.variable].join(" ")}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApp).replace(/</g, "\\u003c") }} />
        <SmoothScroll />
        {children}
      </body>
    </html>
  )
}
