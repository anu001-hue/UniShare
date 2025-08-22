import { createClient } from "@/utils/supabase/client"
import type { RealtimeChannel } from "@supabase/supabase-js"

export interface CollaborationEvent {
  type: "cursor_move" | "selection_change" | "edit_start" | "edit_end" | "user_join" | "user_leave"
  userId: string
  userName: string
  data?: any
  timestamp: number
}

export interface CursorPosition {
  x: number
  y: number
  elementId?: string
}

export interface UserPresence {
  userId: string
  userName: string
  cursor?: CursorPosition
  isEditing?: boolean
  editingElement?: string
  color: string
}

export class RealtimeCollaborationService {
  private supabase = createClient()
  private channel: RealtimeChannel | null = null
  private projectId: string | null = null
  private currentUser: { id: string; name: string } | null = null
  private presenceData: Map<string, UserPresence> = new Map()
  private eventCallbacks: Map<string, (event: CollaborationEvent) => void> = new Map()
  private presenceCallbacks: Map<string, (users: UserPresence[]) => void> = new Map()

  // User colors for collaboration
  private readonly userColors = [
    "#FF6B6B",
    "#4ECDC4",
    "#45B7D1",
    "#96CEB4",
    "#FFEAA7",
    "#DDA0DD",
    "#98D8C8",
    "#F7DC6F",
    "#BB8FCE",
    "#85C1E9",
  ]

  async connect(projectId: string, user: { id: string; name: string }) {
    this.projectId = projectId
    this.currentUser = user

    // Create a channel for this project
    this.channel = this.supabase.channel(`project:${projectId}`, {
      config: {
        presence: {
          key: user.id,
        },
      },
    })

    // Set up presence tracking
    this.channel
      .on("presence", { event: "sync" }, () => {
        const state = this.channel?.presenceState()
        this.updatePresenceData(state || {})
      })
      .on("presence", { event: "join" }, ({ key, newPresences }) => {
        console.log("[v0] User joined:", key, newPresences)
        this.emitEvent({
          type: "user_join",
          userId: key,
          userName: newPresences[0]?.userName || "Unknown",
          timestamp: Date.now(),
        })
      })
      .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        console.log("[v0] User left:", key, leftPresences)
        this.emitEvent({
          type: "user_leave",
          userId: key,
          userName: leftPresences[0]?.userName || "Unknown",
          timestamp: Date.now(),
        })
      })
      .on("broadcast", { event: "collaboration" }, ({ payload }) => {
        this.handleCollaborationEvent(payload as CollaborationEvent)
      })

    // Subscribe and track presence
    await this.channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        const userColor = this.getUserColor(user.id)
        await this.channel?.track({
          userId: user.id,
          userName: user.name,
          color: userColor,
          cursor: null,
          isEditing: false,
          editingElement: null,
        })
      }
    })

    return this.channel
  }

  async disconnect() {
    if (this.channel) {
      await this.channel.unsubscribe()
      this.channel = null
    }
    this.presenceData.clear()
    this.eventCallbacks.clear()
    this.presenceCallbacks.clear()
  }

  // Broadcast collaboration events
  async broadcastEvent(event: Omit<CollaborationEvent, "timestamp">) {
    if (!this.channel || !this.currentUser) return

    const fullEvent: CollaborationEvent = {
      ...event,
      timestamp: Date.now(),
    }

    await this.channel.send({
      type: "broadcast",
      event: "collaboration",
      payload: fullEvent,
    })
  }

  // Update user cursor position
  async updateCursor(position: CursorPosition) {
    if (!this.channel || !this.currentUser) return

    await this.channel.track({
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      color: this.getUserColor(this.currentUser.id),
      cursor: position,
      isEditing: this.presenceData.get(this.currentUser.id)?.isEditing || false,
      editingElement: this.presenceData.get(this.currentUser.id)?.editingElement,
    })

    await this.broadcastEvent({
      type: "cursor_move",
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      data: position,
    })
  }

  // Update editing status
  async updateEditingStatus(isEditing: boolean, elementId?: string) {
    if (!this.channel || !this.currentUser) return

    await this.channel.track({
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      color: this.getUserColor(this.currentUser.id),
      cursor: this.presenceData.get(this.currentUser.id)?.cursor,
      isEditing,
      editingElement: elementId,
    })

    await this.broadcastEvent({
      type: isEditing ? "edit_start" : "edit_end",
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      data: { elementId },
    })
  }

  // Event subscription methods
  onCollaborationEvent(callback: (event: CollaborationEvent) => void): () => void {
    const id = Math.random().toString(36)
    this.eventCallbacks.set(id, callback)
    return () => this.eventCallbacks.delete(id)
  }

  onPresenceChange(callback: (users: UserPresence[]) => void): () => void {
    const id = Math.random().toString(36)
    this.presenceCallbacks.set(id, callback)
    return () => this.presenceCallbacks.delete(id)
  }

  // Get current active users
  getActiveUsers(): UserPresence[] {
    return Array.from(this.presenceData.values())
  }

  private updatePresenceData(state: Record<string, any[]>) {
    this.presenceData.clear()

    Object.entries(state).forEach(([userId, presences]) => {
      if (presences.length > 0) {
        const presence = presences[0] as UserPresence
        this.presenceData.set(userId, presence)
      }
    })

    // Notify presence callbacks
    const users = Array.from(this.presenceData.values())
    this.presenceCallbacks.forEach((callback) => callback(users))
  }

  private handleCollaborationEvent(event: CollaborationEvent) {
    // Don't handle our own events
    if (event.userId === this.currentUser?.id) return

    console.log("[v0] Received collaboration event:", event)
    this.eventCallbacks.forEach((callback) => callback(event))
  }

  private emitEvent(event: CollaborationEvent) {
    this.eventCallbacks.forEach((callback) => callback(event))
  }

  private getUserColor(userId: string): string {
    // Generate consistent color based on user ID
    let hash = 0
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash)
    }
    return this.userColors[Math.abs(hash) % this.userColors.length]
  }
}

// Singleton instance
export const realtimeService = new RealtimeCollaborationService()
