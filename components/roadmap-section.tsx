"use client"

import { useEffect, useRef, memo, useState } from "react"
import { Calendar, Rocket, Gift, Sparkles } from "lucide-react"
import { motion } from "framer-motion"

const roadmapItems = [
  {
    quarter: "Q4 2025",
    title: "Platform Launch",
    description: "Massive site update and full platform launch with advanced AI trading features",
    icon: Rocket,
    status: "upcoming",
  },
  {
    quarter: "Q1 2026",
    title: "CogniX Airdrop",
    description: "Exclusive airdrop for all CogniX token holders and early supporters",
    icon: Gift,
    status: "upcoming",
  },
  {
    quarter: "Future",
    title: "Coming Soon",
    description: "More exciting features and innovations on the horizon",
    icon: Sparkles,
    status: "future",
  },
]

export const RoadmapSection = memo(function RoadmapSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const itemsRef = useRef<(HTMLDivElement | null)[]>([])
  const lineRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    const initAnimations = async () => {
      const gsap = (await import("gsap")).default
      const { ScrollTrigger } = await import("gsap/ScrollTrigger")
      gsap.registerPlugin(ScrollTrigger)

      if (lineRef.current) {
        gsap.from(lineRef.current, {
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 60%",
            end: "bottom 40%",
            scrub: 1,
          },
          scaleY: 0,
          transformOrigin: "top",
          ease: "none",
        })
      }

      itemsRef.current.forEach((item, index) => {
        if (!item) return

        gsap.from(item, {
          scrollTrigger: {
            trigger: item,
            start: "top 85%",
            end: "top 55%",
            scrub: 1,
          },
          x: index % 2 === 0 ? -60 : 60,
          opacity: 0,
          scale: 0.92,
          ease: "power2.out",
        })
      })
    }

    if (mounted) {
      initAnimations()
    }
  }, [mounted])

  return (
    <section ref={sectionRef} className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <motion.div
            className="inline-flex items-center gap-3 glass px-4 py-2 rounded-full mb-6"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <Calendar className="w-5 h-5 text-[oklch(0.2_0.06_250)]" />
            <span className="text-sm text-[oklch(0.75_0_0)]">Roadmap</span>
          </motion.div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">The Journey Ahead</h2>
          <p className="text-xl text-[oklch(0.75_0_0)] max-w-2xl mx-auto leading-relaxed">
            Building the future of AI-powered trading on Solana
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical animated line */}
          <div
            ref={lineRef}
            className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[oklch(0.2_0.06_250)] via-[oklch(0.75_0_0)] to-transparent hidden md:block"
          />

          <div className="space-y-16">
            {roadmapItems.map((item, index) => {
              const Icon = item.icon
              return (
                <div
                  key={index}
                  ref={(el) => {
                    itemsRef.current[index] = el
                  }}
                  className={`flex items-center gap-8 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                >
                  {/* Content - оптимизированная анимация */}
                  <div className="flex-1">
                    <motion.div
                      className={`glass-strong rounded-3xl p-8 glow-blue transition-all duration-500 ${
                        index % 2 === 0 ? "md:text-right" : "md:text-left"
                      }`}
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.3 }}
                    >
                      <motion.div
                        className="inline-flex items-center gap-2 glass px-3 py-1 rounded-full mb-4"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                      >
                        <span className="text-sm text-[oklch(0.75_0_0)] font-semibold">{item.quarter}</span>
                      </motion.div>
                      <h3 className="text-3xl font-bold text-white mb-3">{item.title}</h3>
                      <p className="text-[oklch(0.75_0_0)] leading-relaxed">{item.description}</p>
                    </motion.div>
                  </div>

                  {/* Icon - упрощенная анимация */}
                  <motion.div
                    className="hidden md:flex w-16 h-16 rounded-full glass-strong items-center justify-center flex-shrink-0 glow-blue border-2 border-[oklch(0.2_0.06_250)]"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon className="w-8 h-8 text-white" />
                  </motion.div>

                  {/* Spacer */}
                  <div className="flex-1 hidden md:block" />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
})
