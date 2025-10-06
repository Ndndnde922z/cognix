"use client"

import { Twitter, Send } from "lucide-react"
import { memo } from "react"

export default memo(function FooterSection() {
  return (
    <footer className="relative py-16 px-6 border-t border-[oklch(0.15_0.01_250)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Logo */}
          <div>
            <h3 className="text-3xl font-bold text-white text-glow">CogniX</h3>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-6">
            <a
              href="https://x.com/CogniX_SOL"
              target="_blank"
              rel="noopener noreferrer"
              className="glass p-3 rounded-full hover:glow-silver transition-all duration-300 group"
              suppressHydrationWarning
            >
              <Twitter className="w-5 h-5 text-[oklch(0.75_0_0)] group-hover:text-white transition-colors duration-300" />
            </a>
            <a
              href="https://t.me/CogniXonSOL"
              target="_blank"
              rel="noopener noreferrer"
              className="glass p-3 rounded-full hover:glow-silver transition-all duration-300 group"
              suppressHydrationWarning
            >
              <Send className="w-5 h-5 text-[oklch(0.75_0_0)] group-hover:text-white transition-colors duration-300" />
            </a>
          </div>

          {/* Powered by */}
          <div className="text-center md:text-right">
            <p className="text-[oklch(0.75_0_0)] text-sm">
              Powered by <span className="text-white font-semibold">AI & Solana</span>
            </p>
            <div className="mt-2 flex items-center gap-2 justify-center md:justify-end">
              <div className="w-2 h-2 bg-[oklch(0.2_0.06_250)] rounded-full animate-pulse" />
              <span className="text-xs text-[oklch(0.6_0_0)]">© 2025 CogniX. All rights reserved.</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
})
