"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { UserCursor } from "./user-cursor"
import { SelectionIndicator } from "./selection-indicator"
import type { UserPresence } from "@/lib/collaboration/realtime-service"
import { collaborationManager } from "@/lib/collaboration/collaboration-manager"

interface CollaborationOverlayProps {
  projectId: string
  user: { id: string; name: string }
}

export function CollaborationOverlay({ projectId, user }: CollaborationOverlayProps) {
  const [activeUsers, setActiveUsers] = useState<UserPresence[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const lastCursorUpdate = useRef<number>(0)

  useEffect(() => {
    const initializeCollaboration = async () => {
      try {
        await collaborationManager.initialize(projectId, user)
        setIsInitialized(true)
      } catch (error) {
        console.error("[v0] Failed to initialize collaboration overlay:", error)
      }
    }

    initializeCollaboration()

    return () => {
      collaborationManager.cleanup()
    }
  }, [projectId, user])

  useEffect(() => {
    if (!isInitialized) return

    const unsubscribe = collaborationManager.onUsersChanged((users) => {
      // Filter out current user and only show users with presence data
      const otherUsers = users.filter((u) => u.userId !== user.id && u.cursor)
      setActiveUsers(otherUsers)
    })

    return unsubscribe
  }, [isInitialized, user.id])

  // Handle mouse movement for cursor tracking
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!isInitialized) return

      const now = Date.now()
      // Throttle cursor updates to avoid overwhelming the network
      if (now - lastCursorUpdate.current < 50) return

      lastCursorUpdate.current = now

      const rect = overlayRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      // Get the element under the cursor
      const elementUnderCursor = document.elementFromPoint(event.clientX, event.clientY)
      const elementId = elementUnderCursor?.getAttribute("data-element-id") || undefined

      collaborationManager.updateCursor(x, y, elementId)
    },
    [isInitialized],
  )

  // Handle element selection for editing indicators
  const handleElementClick = useCallback(
    (event: MouseEvent) => {
      if (!isInitialized) return

      const target = event.target as HTMLElement
      const elementId = target.getAttribute("data-element-id")

      if (elementId) {
        collaborationManager.startEditing(elementId)

        // Stop editing after 5 seconds of inactivity
        setTimeout(() => {
          collaborationManager.stopEditing()
        }, 5000)
      }
    },
    [isInitialized],
  )

  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return

    overlay.addEventListener("mousemove", handleMouseMove)
    overlay.addEventListener("click", handleElementClick)

    return () => {
      overlay.removeEventListener("mousemove", handleMouseMove)
      overlay.removeEventListener("click", handleElementClick)
    }
  }, [handleMouseMove, handleElementClick])

  if (!isInitialized) {
    return null
  }

  return (
    <div ref={overlayRef} className="fixed inset-0 pointer-events-none z-30" style={{ pointerEvents: "none" }}>
      {/* User cursors */}
      {activeUsers.map((user) => (
        <UserCursor key={user.userId} user={user} />
      ))}

      {/* Selection indicators */}
      {activeUsers
        .filter((user) => user.isEditing && user.editingElement)
        .map((user) => {
          // In a real implementation, you would get the actual element bounds
          // For now, we'll use a placeholder
          const elementBounds = new DOMRect(user.cursor?.x || 0, user.cursor?.y || 0, 100, 50)

          return <SelectionIndicator key={`${user.userId}-selection`} user={user} elementBounds={elementBounds} />
        })}
    </div>
  )
}
