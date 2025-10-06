"use client"

import { useEffect, useRef, memo, useState } from "react"
import { ThreeBackground } from "./three-background"
import { MagneticButton } from "./magnetic-button"
import { Twitter } from "lucide-react"
import { motion } from "framer-motion"

export const HeroSection = memo(function HeroSection() {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const logoRef = useRef<HTMLHeadingElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    const initAnimations = async () => {
      const gsap = (await import("gsap")).default

      if (logoRef.current) {
        const chars = logoRef.current.textContent?.split("") || []
        logoRef.current.innerHTML = chars.map((char) => `<span class="inline-block">${char}</span>`).join("")

        gsap.from(logoRef.current.children, {
          opacity: 0,
          y: 50,
          stagger: 0.03,
          duration: 0.8,
          ease: "power2.out",
          delay: 0.2,
        })
      }

      if (titleRef.current) {
        const words = titleRef.current.querySelectorAll("span")
        gsap.from(words, {
          opacity: 0,
          y: 35,
          stagger: 0.08,
          duration: 0.9,
          ease: "power2.out",
          delay: 0.5,
        })
      }

      gsap.from(subtitleRef.current, {
        opacity: 0,
        y: 25,
        duration: 0.8,
        ease: "power2.out",
        delay: 0.9,
      })
    }

    if (mounted) {
      initAnimations()
    }
  }, [mounted])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <ThreeBackground />

      {/* Twitter X button - оптимизированная анимация */}
      {mounted && (
        <motion.a
          href="https://x.com/CogniX_SOL"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed top-8 right-8 z-50 glass p-3 rounded-full hover:glow-blue transition-all duration-500 group"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, delay: 1.2 } }}
        >
          <Twitter className="w-6 h-6 text-white group-hover:text-[oklch(0.75_0_0)] transition-colors duration-500" />
        </motion.a>
      )}

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        {/* Logo with character reveal */}
        <div className="mb-12">
          <h1 ref={logoRef} className="text-7xl md:text-9xl font-bold text-white text-glow tracking-tight">
            CogniX
          </h1>
        </div>

        {/* Main headline with word-by-word reveal */}
        <h2
          ref={titleRef}
          className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-8 leading-tight text-balance"
        >
          <span className="inline-block">The</span> <span className="inline-block">Future</span>{" "}
          <span className="inline-block">of</span>{" "}
          <span className="inline-block bg-gradient-to-r from-white via-[oklch(0.75_0_0)] to-[oklch(0.2_0.06_250)] bg-clip-text text-transparent">
            AI Trading
          </span>
        </h2>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="text-xl md:text-2xl text-[oklch(0.75_0_0)] mb-12 max-w-3xl mx-auto leading-relaxed"
        >
          For Solana Traders. Powered by AI.
        </p>

        {/* CTA Button with magnetic effect */}
        <MagneticButton className="bg-gradient-to-r from-[oklch(0.2_0.06_250)] to-[oklch(0.15_0.08_260)] text-white font-semibold text-lg px-12 py-7 rounded-full hover:glow-blue hover:shadow-2xl transition-all duration-300 border-2 border-[oklch(0.2_0.06_250)] hover:border-white">
          Buy CogniX
        </MagneticButton>
      </div>

    </section>
  )
})
