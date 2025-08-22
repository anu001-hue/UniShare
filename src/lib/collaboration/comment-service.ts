import { createClient } from "@/utils/supabase/client"
import { realtimeService } from "./realtime-service"

export interface Comment {
  id: string
  projectId: string
  elementId?: string
  authorId: string
  authorName: string
  authorAvatar?: string
  content: string
  position?: {
    x: number
    y: number
  }
  resolved: boolean
  createdAt: string
  updatedAt: string
  replies?: Comment[]
  parentId?: string
}

export interface CommentThread {
  id: string
  elementId?: string
  position?: {
    x: number
    y: number
  }
  comments: Comment[]
  resolved: boolean
  createdAt: string
  updatedAt: string
}

export class CommentService {
  private supabase = createClient()
  private projectId: string | null = null
  private currentUser: { id: string; name: string; avatar?: string } | null = null
  private commentThreads: Map<string, CommentThread> = new Map()
  private threadCallbacks: Set<(threads: CommentThread[]) => void> = new Set()

  async initialize(projectId: string, user: { id: string; name: string; avatar?: string }) {
    this.projectId = projectId
    this.currentUser = user

    // Load existing comments
    await this.loadComments()

    // Set up real-time subscriptions for comments
    this.setupRealtimeSubscriptions()

    console.log("[v0] Comment service initialized")
  }

  async createComment(
    content: string,
    elementId?: string,
    position?: { x: number; y: number },
    parentId?: string,
  ): Promise<Comment | null> {
    if (!this.projectId || !this.currentUser) return null

    try {
      const comment: Omit<Comment, "id" | "createdAt" | "updatedAt"> = {
        projectId: this.projectId,
        elementId,
        authorId: this.currentUser.id,
        authorName: this.currentUser.name,
        authorAvatar: this.currentUser.avatar,
        content,
        position,
        resolved: false,
        parentId,
      }

      const { data, error } = await this.supabase.from("comments").insert(comment).select().single()

      if (error) {
        console.error("[v0] Error creating comment:", error)
        return null
      }

      const newComment = data as Comment

      // Update local state
      await this.addCommentToThread(newComment)

      // Broadcast to other users
      await realtimeService.broadcastEvent({
        type: "cursor_move", // We'll extend this with comment events
        userId: this.currentUser.id,
        userName: this.currentUser.name,
        data: { type: "comment_created", comment: newComment },
      })

      return newComment
    } catch (error) {
      console.error("[v0] Error creating comment:", error)
      return null
    }
  }

  async updateComment(commentId: string, content: string): Promise<boolean> {
    if (!this.currentUser) return false

    try {
      const { error } = await this.supabase
        .from("comments")
        .update({ content, updatedAt: new Date().toISOString() })
        .eq("id", commentId)
        .eq("authorId", this.currentUser.id) // Only author can edit

      if (error) {
        console.error("[v0] Error updating comment:", error)
        return false
      }

      // Reload comments to update local state
      await this.loadComments()

      return true
    } catch (error) {
      console.error("[v0] Error updating comment:", error)
      return false
    }
  }

  async deleteComment(commentId: string): Promise<boolean> {
    if (!this.currentUser) return false

    try {
      const { error } = await this.supabase
        .from("comments")
        .delete()
        .eq("id", commentId)
        .eq("authorId", this.currentUser.id) // Only author can delete

      if (error) {
        console.error("[v0] Error deleting comment:", error)
        return false
      }

      // Remove from local state
      this.removeCommentFromThreads(commentId)

      return true
    } catch (error) {
      console.error("[v0] Error deleting comment:", error)
      return false
    }
  }

  async resolveThread(threadId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from("comments")
        .update({ resolved: true, updatedAt: new Date().toISOString() })
        .eq("projectId", this.projectId)
        .or(`id.eq.${threadId},parentId.eq.${threadId}`)

      if (error) {
        console.error("[v0] Error resolving thread:", error)
        return false
      }

      // Update local state
      const thread = this.commentThreads.get(threadId)
      if (thread) {
        thread.resolved = true
        thread.comments.forEach((comment) => {
          comment.resolved = true
        })
        this.commentThreads.set(threadId, thread)
        this.notifyThreadCallbacks()
      }

      return true
    } catch (error) {
      console.error("[v0] Error resolving thread:", error)
      return false
    }
  }

  async unresolveThread(threadId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from("comments")
        .update({ resolved: false, updatedAt: new Date().toISOString() })
        .eq("projectId", this.projectId)
        .or(`id.eq.${threadId},parentId.eq.${threadId}`)

      if (error) {
        console.error("[v0] Error unresolving thread:", error)
        return false
      }

      // Update local state
      const thread = this.commentThreads.get(threadId)
      if (thread) {
        thread.resolved = false
        thread.comments.forEach((comment) => {
          comment.resolved = false
        })
        this.commentThreads.set(threadId, thread)
        this.notifyThreadCallbacks()
      }

      return true
    } catch (error) {
      console.error("[v0] Error unresolving thread:", error)
      return false
    }
  }

  getCommentThreads(): CommentThread[] {
    return Array.from(this.commentThreads.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }

  getThreadsForElement(elementId: string): CommentThread[] {
    return this.getCommentThreads().filter((thread) => thread.elementId === elementId)
  }

  onThreadsChanged(callback: (threads: CommentThread[]) => void): () => void {
    this.threadCallbacks.add(callback)
    return () => this.threadCallbacks.delete(callback)
  }

  private async loadComments() {
    if (!this.projectId) return

    try {
      const { data, error } = await this.supabase
        .from("comments")
        .select("*")
        .eq("projectId", this.projectId)
        .order("createdAt", { ascending: true })

      if (error) {
        console.error("[v0] Error loading comments:", error)
        return
      }

      const comments = data as Comment[]

      // Group comments into threads
      this.commentThreads.clear()

      comments.forEach((comment) => {
        this.addCommentToThread(comment)
      })

      this.notifyThreadCallbacks()
    } catch (error) {
      console.error("[v0] Error loading comments:", error)
    }
  }

  private addCommentToThread(comment: Comment) {
    const threadId = comment.parentId || comment.id
    let thread = this.commentThreads.get(threadId)

    if (!thread) {
      // Create new thread
      thread = {
        id: threadId,
        elementId: comment.elementId,
        position: comment.position,
        comments: [],
        resolved: comment.resolved,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
      }
    }

    // Add comment to thread
    if (comment.parentId) {
      // This is a reply
      thread.comments.push(comment)
    } else {
      // This is the root comment
      thread.comments.unshift(comment)
    }

    // Sort comments by creation date
    thread.comments.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

    this.commentThreads.set(threadId, thread)
    this.notifyThreadCallbacks()
  }

  private removeCommentFromThreads(commentId: string) {
    for (const [threadId, thread] of this.commentThreads) {
      const commentIndex = thread.comments.findIndex((c) => c.id === commentId)
      if (commentIndex !== -1) {
        thread.comments.splice(commentIndex, 1)

        // If this was the last comment in the thread, remove the thread
        if (thread.comments.length === 0) {
          this.commentThreads.delete(threadId)
        } else {
          this.commentThreads.set(threadId, thread)
        }

        this.notifyThreadCallbacks()
        break
      }
    }
  }

  private setupRealtimeSubscriptions() {
    if (!this.projectId) return

    // Subscribe to comment changes
    this.supabase
      .channel(`comments:${this.projectId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
          filter: `projectId=eq.${this.projectId}`,
        },
        (payload) => {
          console.log("[v0] Comment change received:", payload)
          // Reload comments when changes occur
          this.loadComments()
        },
      )
      .subscribe()
  }

  private notifyThreadCallbacks() {
    const threads = this.getCommentThreads()
    this.threadCallbacks.forEach((callback) => {
      try {
        callback(threads)
      } catch (error) {
        console.error("[v0] Error in thread callback:", error)
      }
    })
  }
}

// Singleton instance
export const commentService = new CommentService()
