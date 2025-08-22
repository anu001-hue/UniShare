"use client"

import { useState, useEffect } from "react"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Tooltip, TooltipContent, TooltipTrigger } from "@elyrax/ui/tooltip"
import { Badge } from "@elyrax/ui/badge"
import { cn } from "@elyrax/ui/utils"
import { voiceService, type VoiceUser } from "@/lib/collaboration/voice-service"
import { collaborationManager } from "@/lib/collaboration/collaboration-manager"

interface VoiceControlsProps {
  className?: string
}

export function VoiceControls({ className }: VoiceControlsProps) {
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [speakingCount, setSpeakingCount] = useState(0)
  const [connectionState, setConnectionState] = useState<"connecting" | "connected" | "disconnected" | "failed">(
    "disconnected",
  )
  const [voiceUsers, setVoiceUsers] = useState<VoiceUser[]>([])
  const [isInitializing, setIsInitializing] = useState(false)

  useEffect(() => {
    // Set up voice service event listeners
    const unsubscribeConnection = voiceService.on("connectionStateChanged", (state) => {
      setConnectionState(state)
      setIsVoiceEnabled(state === "connected")
    })

    const unsubscribeUserJoined = voiceService.on("userJoined", (user) => {
      setVoiceUsers((prev) => [...prev.filter((u) => u.userId !== user.userId), user])
    })

    const unsubscribeUserLeft = voiceService.on("userLeft", (userId) => {
      setVoiceUsers((prev) => prev.filter((u) => u.userId !== userId))
    })

    const unsubscribeUserMuted = voiceService.on("userMuted", (userId, isMuted) => {
      setVoiceUsers((prev) => prev.map((user) => (user.userId === userId ? { ...user, isMuted } : user)))
    })

    const unsubscribeSpeakingChanged = voiceService.on("speakingChanged", (userId, isSpeaking) => {
      setVoiceUsers((prev) => prev.map((user) => (user.userId === userId ? { ...user, isSpeaking } : user)))
      setSpeakingCount(voiceService.getSpeakingCount())
    })

    // Initialize state
    setIsVoiceEnabled(voiceService.isServiceConnected())
    setIsMuted(voiceService.isUserMuted())
    setSpeakingCount(voiceService.getSpeakingCount())
    setVoiceUsers(voiceService.getActiveUsers())

    return () => {
      unsubscribeConnection()
      unsubscribeUserJoined()
      unsubscribeUserLeft()
      unsubscribeUserMuted()
      unsubscribeSpeakingChanged()
    }
  }, [])

  const handleToggleVoice = async () => {
    if (isVoiceEnabled) {
      // Disable voice
      await collaborationManager.disableVoice()
      setIsVoiceEnabled(false)
      setVoiceUsers([])
      setSpeakingCount(0)
    } else {
      // Enable voice
      setIsInitializing(true)
      try {
        const success = await collaborationManager.enableVoice()
        if (!success) {
          console.error("[v0] Failed to enable voice communication")
        }
      } catch (error) {
        console.error("[v0] Error enabling voice:", error)
      } finally {
        setIsInitializing(false)
      }
    }
  }

  const handleToggleMute = () => {
    const newMutedState = collaborationManager.toggleMute()
    setIsMuted(newMutedState)
  }

  const getVoiceButtonIcon = () => {
    if (isInitializing) {
      return <Icons.LoadingSpinner className="h-4 w-4 animate-spin" />
    }

    if (!isVoiceEnabled) {
      return <img src="/icons/mic.svg" className="h-4 w-4" alt="microphone" />
    }

    if (isMuted) {
      return <img src="/icons/mic-off.svg" className="h-4 w-4" alt="microphone muted" />
    }

    return <img src="/icons/mic.svg" className="h-4 w-4" alt="microphone" />
  }

  const getVoiceButtonVariant = () => {
    if (!isVoiceEnabled) return "outline"
    if (isMuted) return "destructive"
    return "default"
  }

  const getConnectionStatusColor = () => {
    switch (connectionState) {
      case "connected":
        return "bg-green-500"
      case "connecting":
        return "bg-yellow-500"
      case "failed":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Voice Toggle Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="relative">
            <Button
              variant={getVoiceButtonVariant()}
              size="icon"
              className="h-8 w-8 relative"
              onClick={handleToggleVoice}
              disabled={isInitializing}
            >
              {getVoiceButtonIcon()}

              {/* Connection status indicator */}
              <div
                className={cn(
                  "absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-background",
                  getConnectionStatusColor(),
                )}
              />
            </Button>

            {/* Speaking count badge */}
            {isVoiceEnabled && speakingCount > 0 && (
              <Badge
                variant="secondary"
                className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs animate-pulse"
              >
                {speakingCount}
              </Badge>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <div className="text-center">
            <div className="font-medium">{!isVoiceEnabled ? "Join Voice" : isMuted ? "Unmute" : "Mute"}</div>
            {isVoiceEnabled && (
              <div className="text-xs text-muted-foreground mt-1">
                {speakingCount} speaking • {voiceUsers.length} in voice
              </div>
            )}
            {connectionState === "failed" && <div className="text-xs text-red-400 mt-1">Connection failed</div>}
          </div>
        </TooltipContent>
      </Tooltip>

      {/* Mute Toggle (when voice is enabled) */}
      {isVoiceEnabled && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={isMuted ? "destructive" : "outline"}
              size="icon"
              className="h-8 w-8"
              onClick={handleToggleMute}
            >
              {isMuted ? <img src="/icons/mic-off.svg" className="h-4 w-4" alt="microphone muted" /> : <img src="/icons/mic.svg" className="h-4 w-4" alt="microphone" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{isMuted ? "Unmute microphone" : "Mute microphone"}</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
