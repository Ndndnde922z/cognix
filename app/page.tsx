import dynamic from "next/dynamic"
import { SmoothScroll } from "@/components/smooth-scroll"

// Динамическая загрузка компонентов для оптимизации
const HeroSection = dynamic(() => import("@/components/hero-section").then(mod => ({ default: mod.HeroSection })), {
  loading: () => <div className="h-screen" />,
  ssr: true,
})

const AIWindow = dynamic(() => import("@/components/ai-window").then(mod => ({ default: mod.AIWindow })), {
  loading: () => <div className="h-screen" />,
  ssr: true,
})

const RoadmapSection = dynamic(() => import("@/components/roadmap-section").then(mod => ({ default: mod.RoadmapSection })), {
  loading: () => <div className="h-screen" />,
  ssr: true,
})

const FooterSection = dynamic(() => import("@/components/footer-section").then(mod => ({ default: mod.default })), {
  loading: () => <div className="h-64" />,
  ssr: true,
})

export default function Home() {
  return (
    <SmoothScroll>
      <main className="relative min-h-screen bg-black">
        <HeroSection />
        <AIWindow />
        <RoadmapSection />
        <FooterSection />
      </main>
    </SmoothScroll>
  )
}
