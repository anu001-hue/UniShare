import { realtimeService, type UserPresence, type CollaborationEvent } from "./realtime-service"
import { voiceService, type VoiceUser } from "./voice-service"

export interface CollaborationUser extends UserPresence {
  isInVoice?: boolean
  voiceData?: VoiceUser
}

export class CollaborationManager {
  private projectId: string | null = null
  private currentUser: { id: string; name: string } | null = null
  private isInitialized = false
  private collaborationUsers: Map<string, CollaborationUser> = new Map()
  private userCallbacks: Set<(users: CollaborationUser[]) => void> = new Set()

  async initialize(projectId: string, user: { id: string; name: string }) {
    if (this.isInitialized) {
      await this.cleanup()
    }

    this.projectId = projectId
    this.currentUser = user

    try {
      // Initialize realtime collaboration
      await realtimeService.connect(projectId, user)

      // Set up event listeners
      realtimeService.onPresenceChange((users) => {
        this.updateCollaborationUsers(users)
      })

      realtimeService.onCollaborationEvent((event) => {
        this.handleCollaborationEvent(event)
      })

      this.isInitialized = true
      console.log("[v0] Collaboration manager initialized successfully")

      return true
    } catch (error) {
      console.error("[v0] Failed to initialize collaboration manager:", error)
      return false
    }
  }

  async enableVoice(): Promise<boolean> {
    if (!this.currentUser || !this.projectId) {
      console.error("[v0] Cannot enable voice: not initialized")
      return false
    }

    try {
      const initialized = await voiceService.initialize(this.currentUser)
      if (!initialized) return false

      const connected = await voiceService.connect(this.projectId)
      if (!connected) return false

      // Set up voice event listeners
      voiceService.on("userJoined", (voiceUser) => {
        this.updateUserVoiceData(voiceUser.userId, voiceUser)
      })

      voiceService.on("userLeft", (userId) => {
        this.removeUserVoiceData(userId)
      })

      voiceService.on("userMuted", (userId, isMuted) => {
        this.updateUserVoiceData(userId, { isMuted } as Partial<VoiceUser>)
      })

      voiceService.on("speakingChanged", (userId, isSpeaking) => {
        this.updateUserVoiceData(userId, { isSpeaking } as Partial<VoiceUser>)
      })

      console.log("[v0] Voice collaboration enabled successfully")
      return true
    } catch (error) {
      console.error("[v0] Failed to enable voice collaboration:", error)
      return false
    }
  }

  async disableVoice() {
    await voiceService.disconnect()

    // Remove voice data from all users
    this.collaborationUsers.forEach((user, userId) => {
      user.isInVoice = false
      user.voiceData = undefined
      this.collaborationUsers.set(userId, user)
    })

    this.notifyUserCallbacks()
  }

  async cleanup() {
    await realtimeService.disconnect()
    await voiceService.disconnect()

    this.collaborationUsers.clear()
    this.userCallbacks.clear()
    this.isInitialized = false
    this.projectId = null
    this.currentUser = null
  }

  // Voice controls
  toggleMute(): boolean {
    return voiceService.toggleMute()
  }

  getSpeakingCount(): number {
    return voiceService.getSpeakingCount()
  }

  isVoiceEnabled(): boolean {
    return voiceService.isServiceConnected()
  }

  isUserMuted(): boolean {
    return voiceService.isUserMuted()
  }

  // Realtime collaboration methods
  async updateCursor(x: number, y: number, elementId?: string) {
    await realtimeService.updateCursor({ x, y, elementId })
  }

  async startEditing(elementId: string) {
    await realtimeService.updateEditingStatus(true, elementId)
  }

  async stopEditing() {
    await realtimeService.updateEditingStatus(false)
  }

  // User management
  getCollaborationUsers(): CollaborationUser[] {
    return Array.from(this.collaborationUsers.values())
  }

  onUsersChanged(callback: (users: CollaborationUser[]) => void): () => void {
    this.userCallbacks.add(callback)
    return () => this.userCallbacks.delete(callback)
  }

  private updateCollaborationUsers(presenceUsers: UserPresence[]) {
    // Update presence data
    presenceUsers.forEach((user) => {
      const existing = this.collaborationUsers.get(user.userId) || ({} as CollaborationUser)
      this.collaborationUsers.set(user.userId, {
        ...existing,
        ...user,
      })
    })

    // Remove users who are no longer present
    const activeUserIds = new Set(presenceUsers.map((u) => u.userId))
    for (const [userId] of this.collaborationUsers) {
      if (!activeUserIds.has(userId)) {
        this.collaborationUsers.delete(userId)
      }
    }

    this.notifyUserCallbacks()
  }

  private updateUserVoiceData(userId: string, voiceData: Partial<VoiceUser>) {
    const existing = this.collaborationUsers.get(userId) || ({} as CollaborationUser)
    const currentVoiceData = existing.voiceData || ({} as VoiceUser)

    this.collaborationUsers.set(userId, {
      ...existing,
      isInVoice: true,
      voiceData: {
        ...currentVoiceData,
        ...voiceData,
      } as VoiceUser,
    })

    this.notifyUserCallbacks()
  }

  private removeUserVoiceData(userId: string) {
    const existing = this.collaborationUsers.get(userId)
    if (existing) {
      existing.isInVoice = false
      existing.voiceData = undefined
      this.collaborationUsers.set(userId, existing)
    }

    this.notifyUserCallbacks()
  }

  private handleCollaborationEvent(event: CollaborationEvent) {
    console.log("[v0] Handling collaboration event:", event.type, event)

    // Handle different event types as needed
    switch (event.type) {
      case "user_join":
        console.log(`[v0] User ${event.userName} joined the project`)
        break
      case "user_leave":
        console.log(`[v0] User ${event.userName} left the project`)
        break
      case "cursor_move":
        // Cursor updates are handled via presence
        break
      case "edit_start":
        console.log(`[v0] User ${event.userName} started editing ${event.data?.elementId}`)
        break
      case "edit_end":
        console.log(`[v0] User ${event.userName} stopped editing`)
        break
    }
  }

  private notifyUserCallbacks() {
    const users = this.getCollaborationUsers()
    this.userCallbacks.forEach((callback) => {
      try {
        callback(users)
      } catch (error) {
        console.error("[v0] Error in user callback:", error)
      }
    })
  }
}

// Singleton instance
export const collaborationManager = new CollaborationManager()
