"use client"

import { useState, useEffect } from "react"
import { Icons } from "@elyrax/ui/icons"
import { cn } from "@elyrax/ui/utils"
import { voiceService } from "@/lib/collaboration/voice-service"

interface VoiceStatusIndicatorProps {
  userId: string
  className?: string
  size?: "sm" | "md" | "lg"
}

export function VoiceStatusIndicator({ userId, className, size = "md" }: VoiceStatusIndicatorProps) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)

  useEffect(() => {
    const unsubscribeSpeaking = voiceService.on("speakingChanged", (id, speaking) => {
      if (id === userId) {
        setIsSpeaking(speaking)
      }
    })

    const unsubscribeMuted = voiceService.on("userMuted", (id, muted) => {
      if (id === userId) {
        setIsMuted(muted)
      }
    })

    const unsubscribeAudioLevel = voiceService.on("audioLevelChanged", (id, level) => {
      if (id === userId) {
        setAudioLevel(level)
      }
    })

    // Initialize state
    const users = voiceService.getActiveUsers()
    const user = users.find((u) => u.userId === userId)
    if (user) {
      setIsSpeaking(user.isSpeaking)
      setIsMuted(user.isMuted)
      setAudioLevel(user.audioLevel)
    }

    return () => {
      unsubscribeSpeaking()
      unsubscribeMuted()
      unsubscribeAudioLevel()
    }
  }, [userId])

  const sizeClasses = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }

  const iconSizeClasses = {
    sm: "h-2 w-2",
    md: "h-3 w-3",
    lg: "h-4 w-4",
  }

  if (!isSpeaking && !isMuted) {
    return null
  }

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {/* Background circle */}
      <div
        className={cn(
          "rounded-full flex items-center justify-center",
          sizeClasses[size],
          isSpeaking ? "bg-green-500 animate-pulse" : "bg-red-500",
          isMuted && "bg-red-500",
        )}
      >
        {/* Icon */}
        {isMuted ? (
          <img src="/icons/mic-off.svg" className={cn("text-white", iconSizeClasses[size])} alt="microphone muted" />
        ) : (
          <img src="/icons/mic.svg" className={cn("text-white", iconSizeClasses[size])} alt="microphone" />
        )}
      </div>

      {/* Audio level bars (only when speaking and not muted) */}
      {isSpeaking && !isMuted && size !== "sm" && (
        <div className="absolute -bottom-1 -right-1 flex items-end gap-0.5">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-0.5 bg-green-500 rounded-full transition-all duration-100",
                audioLevel > (i + 1) * 0.33 ? "h-1.5" : "h-0.5",
                audioLevel > (i + 1) * 0.33 ? "opacity-100" : "opacity-30",
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}
