"use client"

import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@elyrax/ui/avatar"
import { Badge } from "@elyrax/ui/badge"
import { cn } from "@elyrax/ui/utils"
import { motion, AnimatePresence } from "motion/react"
import type { UserPresence } from "@/lib/collaboration/realtime-service"

interface UserCursorProps {
  user: UserPresence
  className?: string
}

export function UserCursor({ user, className }: UserCursorProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    // Hide cursor after 3 seconds of inactivity
    const timer = setTimeout(() => {
      setIsVisible(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [user.cursor])

  if (!user.cursor || !isVisible) {
    return null
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={cn("absolute pointer-events-none z-50", className)}
        style={{
          left: user.cursor.x,
          top: user.cursor.y,
          transform: "translate(-2px, -2px)",
        }}
      >
        {/* Cursor pointer */}
        <div className="relative">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            className="drop-shadow-sm"
            style={{ color: user.color }}
          >
            <path
              d="M3 3L17 9L10 10L9 17L3 3Z"
              fill="currentColor"
              stroke="white"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </svg>

          {/* User info badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-5 left-2 flex items-center gap-2 bg-background border border-border rounded-lg px-2 py-1 shadow-lg"
            style={{ borderColor: user.color }}
          >
            <Avatar className="h-4 w-4">
              <AvatarImage src={`/abstract-geometric-shapes.png?height=16&width=16&query=${user.userName}`} />
              <AvatarFallback className="text-xs" style={{ backgroundColor: user.color, color: "white" }}>
                {user.userName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs font-medium whitespace-nowrap">{user.userName}</span>
            {user.isEditing && (
              <Badge variant="secondary" className="h-4 px-1 text-xs">
                Editing
              </Badge>
            )}
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
