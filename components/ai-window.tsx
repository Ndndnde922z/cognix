"use client"

import { useEffect, useRef, useState, memo, useCallback } from "react"
import { Sparkles, Loader2, Send, Lock } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface Message {
  role: "user" | "ai"
  text: string
}

const ACCESS_CODE = "COGNIXONSOL"
const ACCESS_KEY = "cognix_ai_access"

export const AIWindow = memo(function AIWindow() {
  const sectionRef = useRef<HTMLElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "Hello! I'm CogniX AI, your crypto trading assistant. Ask me about market trends, trading strategies, or any cryptocurrency!" }
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [hasAccess, setHasAccess] = useState(false)
  const [accessCode, setAccessCode] = useState("")
  const [showAccessError, setShowAccessError] = useState(false)

  // Исправление hydration error - ждем монтирования на клиенте
  useEffect(() => {
    setMounted(true)
    // Проверка сохраненного доступа
    const savedAccess = localStorage.getItem(ACCESS_KEY)
    if (savedAccess === ACCESS_CODE) {
      setHasAccess(true)
    }
  }, [])

  // Управление скроллом страницы при наведении на чат - с мемоизацией
  const handleChatMouseEnter = useCallback(() => {
    if (chatContainerRef.current) {
      const hasScroll = chatContainerRef.current.scrollHeight > chatContainerRef.current.clientHeight
      const hasMultipleMessages = messages.length > 1
      
      if (hasScroll || hasMultipleMessages) {
        chatContainerRef.current.setAttribute('data-lenis-prevent', '')
        document.body.style.overflow = 'hidden'
      }
    }
  }, [messages.length])

  const handleChatMouseLeave = useCallback(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.removeAttribute('data-lenis-prevent')
      document.body.style.overflow = ''
    }
  }, [])

  // Auto-scroll to bottom when new messages arrive (only in chat container)
  useEffect(() => {
    if (mounted && messages.length > 1) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }
  }, [messages, mounted])

  useEffect(() => {
    const initAnimations = async () => {
      const gsap = (await import("gsap")).default
      const { ScrollTrigger } = await import("gsap/ScrollTrigger")
      gsap.registerPlugin(ScrollTrigger)

      gsap.from(sectionRef.current, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "top 45%",
          scrub: 1,
        },
        y: 60,
        opacity: 0,
        scale: 0.95,
        ease: "power2.out",
      })
    }

    if (mounted) {
      initAnimations()
    }
  }, [mounted])

  const handleAccessSubmit = useCallback(() => {
    if (accessCode === ACCESS_CODE) {
      setHasAccess(true)
      setShowAccessError(false)
      localStorage.setItem(ACCESS_KEY, ACCESS_CODE)
    } else {
      setShowAccessError(true)
      setTimeout(() => setShowAccessError(false), 3000)
    }
  }, [accessCode])

  const handleAccessKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAccessSubmit()
    }
  }, [handleAccessSubmit])

  const handleAccessFormSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    handleAccessSubmit()
  }, [handleAccessSubmit])

  const sendMessage = useCallback(async () => {
    if (!inputMessage.trim() || isLoading || !hasAccess) return

    const userMessage: Message = { role: "user", text: inputMessage.trim() }
    setMessages((prev) => [...prev, userMessage])
    setInputMessage("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Access-Code": ACCESS_CODE,
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Детальная обработка ошибок
        let errorText = "Sorry, I encountered an error. "
        
        if (data.error) {
          errorText += data.error
        }
        
        if (data.suggestion) {
          errorText += `\n\n💡 ${data.suggestion}`
        }
        
        if (data.details) {
          console.error("API Error details:", data.details)
        }
        
        throw new Error(errorText)
      }

      const aiMessage: Message = { role: "ai", text: data.message }
      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("Error sending message:", error)
      const errorText = error instanceof Error ? error.message : "Unknown error occurred"
      const errorMessage: Message = {
        role: "ai",
        text: errorText || "Sorry, I encountered an error. Please try again later.",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [inputMessage, isLoading, messages, hasAccess])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }, [sendMessage])

  const handleFormSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    sendMessage()
  }, [sendMessage])

  return (
    <section ref={sectionRef} className="relative py-32 px-6 overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.div
            className="inline-flex items-center gap-3 glass px-4 py-2 rounded-full mb-6"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <Sparkles className="w-5 h-5 text-[oklch(0.2_0.06_250)]" />
            <span className="text-sm text-[oklch(0.75_0_0)]">AI-Powered Intelligence</span>
          </motion.div>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6">Your AI Trading Assistant</h2>
          <p className="text-xl text-[oklch(0.75_0_0)] max-w-2xl mx-auto leading-relaxed">
            Real-time market analysis and trading signals powered by advanced AI
          </p>
        </div>

        {/* AI Chat Window - упрощенная анимация */}
        <motion.div
          className="glass-strong rounded-3xl p-8 glow-blue border-2 border-[oklch(0.2_0.06_250)] relative overflow-hidden"
          whileHover={{ scale: 1.005 }}
          transition={{ duration: 0.3 }}
          onMouseEnter={handleChatMouseEnter}
          onMouseLeave={handleChatMouseLeave}
        >
          {/* Access Lock Overlay */}
          <AnimatePresence>
            {!hasAccess && mounted && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-10 bg-[oklch(0.1_0.06_250)]/95 backdrop-blur-xl flex items-center justify-center rounded-3xl"
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="text-center max-w-md px-8"
                >
                  {/* Animated Lock Icon */}
                  <motion.div
                    animate={{ 
                      rotate: [0, -5, 5, -5, 0],
                      scale: [1, 1.03, 1]
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Number.POSITIVE_INFINITY,
                      repeatDelay: 3
                    }}
                    className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-[oklch(0.2_0.06_250)] to-[oklch(0.15_0.08_260)] mb-6 glow-blue"
                  >
                    <Lock className="w-10 h-10 text-white" />
                  </motion.div>

                  <h3 className="text-3xl font-bold text-white mb-3">
                    Access Code Required
                  </h3>
                  <p className="text-[oklch(0.75_0_0)] mb-8 text-lg">
                    Enter your exclusive access code to unlock CogniX AI
                  </p>

                  {/* Access Code Input */}
                  <form onSubmit={handleAccessFormSubmit} className="space-y-4">
                    <div className="relative">
                      <Input
                        value={accessCode}
                        onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                        onKeyDown={handleAccessKeyDown}
                        placeholder="Enter access code"
                        maxLength={12}
                        className={`
                          w-full text-center text-lg font-mono tracking-wider uppercase
                          bg-[oklch(0.15_0.06_250)]/50 border-2 text-white placeholder:text-[oklch(0.5_0_0)]
                          focus:ring-[oklch(0.2_0.06_250)] transition-all duration-300
                          ${showAccessError 
                            ? 'border-red-500 focus:border-red-500 shake' 
                            : 'border-[oklch(0.3_0.06_250)] focus:border-[oklch(0.2_0.06_250)]'
                          }
                        `}
                      />
                      <AnimatePresence>
                        {showAccessError && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="absolute -bottom-6 left-0 right-0 text-red-400 text-sm"
                          >
                            Invalid access code
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    <Button
                      type="submit"
                      disabled={!accessCode.trim()}
                      className="w-full bg-gradient-to-r from-[oklch(0.2_0.06_250)] to-[oklch(0.15_0.08_260)] text-white hover:glow-silver disabled:opacity-50 disabled:cursor-not-allowed h-12 text-lg font-semibold"
                    >
                      <Lock className="w-5 h-5 mr-2" />
                      Unlock Access
                    </Button>
                  </form>

                  {/* Decorative Elements */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      opacity: [0.2, 0.4, 0.2]
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "easeInOut"
                    }}
                    className="absolute top-10 right-10 w-32 h-32 rounded-full bg-[oklch(0.2_0.06_250)] blur-3xl"
                  />
                  <motion.div
                    animate={{ 
                      scale: [1, 1.15, 1],
                      opacity: [0.15, 0.35, 0.15]
                    }}
                    transition={{ 
                      duration: 4,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "easeInOut",
                      delay: 1
                    }}
                    className="absolute bottom-10 left-10 w-40 h-40 rounded-full bg-[oklch(0.15_0.08_260)] blur-3xl"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col h-[600px]">
            {/* Messages Container */}
            <div 
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-thin scrollbar-thumb-[oklch(0.3_0.06_250)] scrollbar-track-transparent"
              style={{ overscrollBehavior: 'contain' }}
            >
              <AnimatePresence>
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.3 }}
                    className={`glass rounded-2xl p-6 ${
                      message.role === "user" 
                        ? "ml-auto max-w-[80%] bg-[oklch(0.2_0.06_250)]/30" 
                        : "mr-auto max-w-[95%]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {message.role === "ai" && (
                        <motion.div
                          className="w-10 h-10 rounded-full bg-[oklch(0.2_0.06_250)] flex items-center justify-center flex-shrink-0"
                          animate={{ rotate: [0, 360] }}
                          transition={{ duration: 20, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                        >
                          <Sparkles className="w-5 h-5 text-white" />
                        </motion.div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm text-[oklch(0.75_0_0)] mb-1">
                          {message.role === "ai" ? "CogniX AI" : "You"}
                        </p>
                        <p className="text-white leading-relaxed whitespace-pre-wrap">{message.text}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="glass rounded-2xl p-6"
                >
                  <div className="flex items-start gap-4">
                    <motion.div
                      className="w-10 h-10 rounded-full bg-[oklch(0.2_0.06_250)] flex items-center justify-center flex-shrink-0"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
                    >
                      <Sparkles className="w-5 h-5 text-white" />
                    </motion.div>
                    <div className="flex-1">
                      <p className="text-sm text-[oklch(0.75_0_0)] mb-1">CogniX AI</p>
                      <div className="flex gap-1">
                        <motion.div
                          className="w-2 h-2 rounded-full bg-white"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: 0 }}
                        />
                        <motion.div
                          className="w-2 h-2 rounded-full bg-white"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: 0.2 }}
                        />
                        <motion.div
                          className="w-2 h-2 rounded-full bg-white"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: 0.4 }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleFormSubmit} className="flex gap-3 items-end">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about crypto markets, trading strategies..."
                disabled={isLoading}
                className="flex-1 bg-[oklch(0.15_0.06_250)]/50 border-[oklch(0.3_0.06_250)] text-white placeholder:text-[oklch(0.5_0_0)] focus:border-[oklch(0.2_0.06_250)] focus:ring-[oklch(0.2_0.06_250)] resize-none min-h-[44px]"
              />
              <Button
                type="submit"
                disabled={isLoading || !inputMessage.trim()}
                className="bg-gradient-to-r from-[oklch(0.2_0.06_250)] to-[oklch(0.15_0.08_260)] text-white hover:glow-silver disabled:opacity-50 disabled:cursor-not-allowed h-[44px] px-6"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  )
})
