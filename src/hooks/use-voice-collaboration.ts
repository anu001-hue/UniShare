"use client"

import { useState, useEffect, useCallback } from "react"
import { collaborationManager } from "@/lib/collaboration/collaboration-manager"
import { voiceService, type VoiceUser } from "@/lib/collaboration/voice-service"

export function useVoiceCollaboration() {
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [speakingCount, setSpeakingCount] = useState(0)
  const [voiceUsers, setVoiceUsers] = useState<VoiceUser[]>([])
  const [connectionState, setConnectionState] = useState<"connecting" | "connected" | "disconnected" | "failed">(
    "disconnected",
  )
  const [showPermissionModal, setShowPermissionModal] = useState(false)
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

  const enableVoice = useCallback(async () => {
    setIsInitializing(true)
    try {
      const success = await collaborationManager.enableVoice()
      if (!success) {
        // Show permission modal if access was denied
        setShowPermissionModal(true)
      }
      return success
    } catch (error) {
      console.error("[v0] Error enabling voice:", error)
      setShowPermissionModal(true)
      return false
    } finally {
      setIsInitializing(false)
    }
  }, [])

  const disableVoice = useCallback(async () => {
    await collaborationManager.disableVoice()
    setIsVoiceEnabled(false)
    setVoiceUsers([])
    setSpeakingCount(0)
  }, [])

  const toggleMute = useCallback(() => {
    const newMutedState = collaborationManager.toggleMute()
    setIsMuted(newMutedState)
    return newMutedState
  }, [])

  const handlePermissionAllow = useCallback(async () => {
    setShowPermissionModal(false)
    await enableVoice()
  }, [enableVoice])

  const handlePermissionDeny = useCallback(() => {
    setShowPermissionModal(false)
  }, [])

  return {
    // State
    isVoiceEnabled,
    isMuted,
    speakingCount,
    voiceUsers,
    connectionState,
    showPermissionModal,
    isInitializing,

    // Actions
    enableVoice,
    disableVoice,
    toggleMute,
    handlePermissionAllow,
    handlePermissionDeny,

    // Computed
    isConnected: connectionState === "connected",
    isConnecting: connectionState === "connecting",
    hasFailed: connectionState === "failed",
  }
}
