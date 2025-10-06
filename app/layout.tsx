import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import dynamic from "next/dynamic"

export const metadata: Metadata = {
  metadataBase: new URL('https://cognix.app'),
  title: {
    default: "CogniX - AI-Powered Trading for Solana",
    template: "%s | CogniX"
  },
  description: "The future of AI trading on Solana. Powered by advanced AI technology. Execute smart trades with cutting-edge artificial intelligence.",
  keywords: ["Solana", "AI Trading", "CogniX", "Cryptocurrency", "DeFi", "Trading Bot", "Machine Learning", "Blockchain"],
  authors: [{ name: "CogniX Team" }],
  creator: "CogniX",
  publisher: "CogniX",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://cognix.app",
    siteName: "CogniX",
    title: "CogniX - AI-Powered Trading for Solana",
    description: "The future of AI trading on Solana. Powered by advanced AI technology.",
    images: [
      {
        url: "/icon.png",
        width: 1200,
        height: 630,
        alt: "CogniX - AI Trading Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CogniX - AI-Powered Trading for Solana",
    description: "The future of AI trading on Solana. Powered by advanced AI technology.",
    images: ["/icon.png"],
    creator: "@cognixonsol",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [
      { url: "/icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const PreconnectHints = () => (
    <>
      <link rel="preconnect" href="https://openrouter.ai" />
      <link rel="dns-prefetch" href="https://openrouter.ai" />
    </>
  )

  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <PreconnectHints />
        <Suspense fallback={null}>
          {children}
          <Analytics />
        </Suspense>
      </body>
    </html>
  )
}
