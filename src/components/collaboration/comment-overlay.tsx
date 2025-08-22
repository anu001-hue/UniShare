"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import Image from "next/image"
import { Textarea } from "@elyrax/ui/textarea"
import { cn } from "@elyrax/ui/utils"
import { commentService, type CommentThread } from "@/lib/collaboration/comment-service"
import { CommentThreadComponent } from "./comment-thread"

interface CommentOverlayProps {
  projectId: string
  user: { id: string; name: string; avatar?: string }
  renderToggleButton?: (props: {
    isCreatingComment: boolean
    onClick: () => void
  }) => React.ReactNode
}

export function CommentOverlay({ projectId, user, renderToggleButton }: CommentOverlayProps) {
  const [commentThreads, setCommentThreads] = useState<CommentThread[]>([])
  const [isCreatingComment, setIsCreatingComment] = useState(false)
  const [newCommentPosition, setNewCommentPosition] = useState<{ x: number; y: number } | null>(null)
  const [newCommentContent, setNewCommentContent] = useState("")
  const [selectedThread, setSelectedThread] = useState<CommentThread | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Initialize comment service
    commentService.initialize(projectId, user)

    // Subscribe to comment changes
    const unsubscribe = commentService.onThreadsChanged((threads) => {
      setCommentThreads(threads)
    })

    return () => {
      unsubscribe()
    }
  }, [projectId, user])

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      // Only handle clicks when in comment creation mode
      if (!isCreatingComment) return

      // Don't create comment if clicking on existing comment or UI elements
      const target = event.target as HTMLElement
      if (target.closest("[data-comment-thread]") || target.closest("[data-comment-ui]")) {
        return
      }

      // Get click position relative to the viewport
      const rect = overlayRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      setNewCommentPosition({ x, y })
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsCreatingComment(false)
        setNewCommentPosition(null)
        setNewCommentContent("")
        setSelectedThread(null)
      }
    }

    if (isCreatingComment) {
      document.addEventListener("click", handleClick)
      document.addEventListener("keydown", handleKeyDown)
    }

    return () => {
      document.removeEventListener("click", handleClick)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isCreatingComment])

  const handleCreateComment = async () => {
    if (!newCommentContent.trim() || !newCommentPosition || isSubmitting) return

    setIsSubmitting(true)
    try {
      const success = await commentService.createComment(
        newCommentContent.trim(),
        undefined, // elementId - could be determined by the clicked element
        newCommentPosition,
      )

      if (success) {
        setNewCommentContent("")
        setNewCommentPosition(null)
        setIsCreatingComment(false)
      }
    } catch (error) {
      console.error("[v0] Error creating comment:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleThreadClick = (thread: CommentThread) => {
    setSelectedThread(thread)
  }

  const handleToggleComment = () => {
    setIsCreatingComment(!isCreatingComment)
    setNewCommentPosition(null)
    setNewCommentContent("")
    setSelectedThread(null)
  }

  return (
    <>
      {renderToggleButton?.({
        isCreatingComment,
        onClick: handleToggleComment,
      })}

      {/* Comment Overlay */}
      <div
        ref={overlayRef}
        className={cn(
          "fixed inset-0 pointer-events-none z-40",
          isCreatingComment && "pointer-events-auto cursor-crosshair",
        )}
      >
        {/* Existing Comment Threads */}
        {commentThreads
          .filter((thread) => !thread.resolved || selectedThread?.id === thread.id)
          .map((thread) => (
            <div
              key={thread.id}
              data-comment-thread
              className="absolute pointer-events-auto"
              style={{
                left: thread.position?.x || 0,
                top: thread.position?.y || 0,
                transform: "translate(-50%, -100%)",
              }}
            >
              {selectedThread?.id === thread.id ? (
                <CommentThreadComponent thread={thread} onClose={() => setSelectedThread(null)} className="mb-2" />
              ) : (
                <Button
                  variant="default"
                  size="icon"
                  className="h-8 w-8 rounded-full shadow-lg bg-blue-500 hover:bg-blue-600"
                  onClick={() => handleThreadClick(thread)}
                >
                  <Image src="/icons/message.svg" width={16} height={16} alt="Message" />
                </Button>
              )}
            </div>
          ))}

        {/* New Comment Input */}
        {newCommentPosition && (
          <div
            data-comment-ui
            className="absolute pointer-events-auto"
            style={{
              left: newCommentPosition.x,
              top: newCommentPosition.y,
              transform: "translate(-50%, -100%)",
            }}
          >
            <div className="bg-background border border-border rounded-lg shadow-lg p-4 w-80 mb-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Image src="/icons/message.svg" width={16} height={16} alt="Message" className="text-muted-foreground" />
                  <span className="text-sm font-medium">New Comment</span>
                </div>

                <Textarea
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  placeholder="Leave a comment..."
                  className="min-h-[80px]"
                  autoFocus
                />

                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={handleCreateComment} disabled={!newCommentContent.trim() || isSubmitting}>
                    {isSubmitting ? <Icons.LoadingSpinner className="h-3 w-3 animate-spin mr-1" /> : null}
                    Comment
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setNewCommentPosition(null)
                      setNewCommentContent("")
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Comment Mode Indicator */}
      {isCreatingComment && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50" data-comment-ui>
          <div className="bg-background border border-border rounded-lg px-4 py-2 shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              <Image src="/icons/MousePointer.svg" width={16} height={16} alt="Mouse pointer" className="text-muted-foreground" />
              <span>Click anywhere to add a comment</span>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">Esc</kbd>
              <span className="text-muted-foreground">to exit</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
