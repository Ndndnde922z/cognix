"use client"

import type React from "react"
import { useRef, useState, memo, useCallback } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
  size?: "default" | "sm" | "lg" | "icon"
}

export const MagneticButton = memo(function MagneticButton({ 
  children, 
  className, 
  onClick, 
  size = "lg" 
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = e
    const { width, height, left, top } = e.currentTarget.getBoundingClientRect()
    const x = (clientX - (left + width / 2)) * 0.2 // Уменьшаем интенсивность
    const y = (clientY - (top + height / 2)) * 0.2
    setPosition({ x, y })
  }, [])

  const reset = useCallback(() => {
    setPosition({ x: 0, y: 0 })
  }, [])

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 100, damping: 15, mass: 0.15 }}
      className="inline-block"
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2 }}
      >
        <Button size={size} className={className} onClick={onClick}>
          {children}
        </Button>
      </motion.div>
    </motion.div>
  )
})
