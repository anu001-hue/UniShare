"use client"

import { useState, useEffect, useRef } from "react"
import { cn } from "@elyrax/ui/utils"
import { voiceService } from "@/lib/collaboration/voice-service"

interface AudioVisualizerProps {
  userId?: string
  className?: string
  barCount?: number
  height?: number
  animated?: boolean
}

export function AudioVisualizer({
  userId,
  className,
  barCount = 5,
  height = 20,
  animated = true,
}: AudioVisualizerProps) {
  const [audioLevel, setAudioLevel] = useState(0)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const animationRef = useRef<number>()

  useEffect(() => {
    if (!userId) return

    const unsubscribeAudioLevel = voiceService.on("audioLevelChanged", (id, level) => {
      if (id === userId) {
        setAudioLevel(level)
      }
    })

    const unsubscribeSpeaking = voiceService.on("speakingChanged", (id, speaking) => {
      if (id === userId) {
        setIsSpeaking(speaking)
      }
    })

    // Initialize state
    const users = voiceService.getActiveUsers()
    const user = users.find((u) => u.userId === userId)
    if (user) {
      setAudioLevel(user.audioLevel)
      setIsSpeaking(user.isSpeaking)
    }

    return () => {
      unsubscribeAudioLevel()
      unsubscribeSpeaking()
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [userId])

  // Generate bar heights based on audio level
  const getBarHeight = (index: number) => {
    if (!isSpeaking) return 2

    // Create a wave-like pattern
    const normalizedIndex = index / (barCount - 1)
    const waveHeight = Math.sin(normalizedIndex * Math.PI) * audioLevel
    const baseHeight = 2
    const maxHeight = height - 4

    return Math.max(baseHeight, Math.min(maxHeight, baseHeight + waveHeight * maxHeight))
  }

  return (
    <div className={cn("flex items-end gap-0.5", className)} style={{ height }}>
      {[...Array(barCount)].map((_, index) => (
        <div
          key={index}
          className={cn(
            "bg-current rounded-full transition-all duration-150",
            isSpeaking ? "opacity-100" : "opacity-30",
            animated && isSpeaking && "animate-pulse",
          )}
          style={{
            width: 2,
            height: getBarHeight(index),
            animationDelay: `${index * 50}ms`,
          }}
        />
      ))}
    </div>
  )
}
