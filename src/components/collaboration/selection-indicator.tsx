"use client"

import { cn } from "@elyrax/ui/utils"
import { motion } from "motion/react"
import type { UserPresence } from "@/lib/collaboration/realtime-service"

interface SelectionIndicatorProps {
  user: UserPresence
  elementBounds: DOMRect
  className?: string
}

export function SelectionIndicator({ user, elementBounds, className }: SelectionIndicatorProps) {
  if (!user.isEditing || !user.editingElement) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn("absolute pointer-events-none z-40", className)}
      style={{
        left: elementBounds.left,
        top: elementBounds.top,
        width: elementBounds.width,
        height: elementBounds.height,
      }}
    >
      {/* Selection outline */}
      <div
        className="absolute inset-0 border-2 rounded-sm"
        style={{
          borderColor: user.color,
          boxShadow: `0 0 0 1px ${user.color}20`,
        }}
      >
        {/* Animated border */}
        <div
          className="absolute inset-0 border-2 border-dashed rounded-sm animate-pulse"
          style={{ borderColor: user.color }}
        />
      </div>

      {/* User label */}
      <div
        className="absolute -top-6 left-0 bg-background border border-border rounded px-2 py-1 text-xs font-medium shadow-sm"
        style={{ borderColor: user.color, color: user.color }}
      >
        {user.userName} is editing
      </div>
    </motion.div>
  )
}
