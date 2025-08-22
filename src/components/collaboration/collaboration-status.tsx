"use client"

import { useState, useEffect } from "react"
import { Badge } from "@elyrax/ui/badge"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Popover, PopoverContent, PopoverTrigger } from "@elyrax/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@elyrax/ui/avatar"
import { cn } from "@elyrax/ui/utils"
import { collaborationManager, type CollaborationUser } from "@/lib/collaboration/collaboration-manager"
import { VoiceStatusIndicator } from "./voice-status-indicator"
import { AudioVisualizer } from "./audio-visualizer"

interface CollaborationStatusProps {
  className?: string
}

export function CollaborationStatus({ className }: CollaborationStatusProps) {
  const [users, setUsers] = useState<CollaborationUser[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const unsubscribe = collaborationManager.onUsersChanged((collaborationUsers) => {
      setUsers(collaborationUsers)
    })

    // Initialize with current users
    setUsers(collaborationManager.getCollaborationUsers())

    return unsubscribe
  }, [])

  const activeUsers = users.filter((user) => user.cursor || user.isInVoice)
  const editingUsers = users.filter((user) => user.isEditing)
  const voiceUsers = users.filter((user) => user.isInVoice)

  if (activeUsers.length === 0) {
    return null
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <div className="flex -space-x-2">
            {activeUsers.slice(0, 3).map((user) => (
              <Avatar key={user.userId} className="h-6 w-6 border-2 border-background">
                <AvatarImage src={`/abstract-geometric-shapes.png?height=24&width=24&query=${user.userName}`} />
                <AvatarFallback className="text-xs" style={{ backgroundColor: user.color, color: "white" }}>
                  {user.userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ))}
          </div>
          <span className="text-sm">{activeUsers.length}</span>
          {editingUsers.length > 0 && (
            <Badge variant="secondary" className="h-4 px-1 text-xs animate-pulse">
              {editingUsers.length} editing
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <img src="/icons/user.svg" className="h-4 w-4 text-muted-foreground" alt="users" />
            <span className="font-medium">Active Collaborators</span>
            <Badge variant="secondary" className="ml-auto">
              {activeUsers.length} online
            </Badge>
          </div>

          <div className="space-y-3">
            {activeUsers.map((user) => (
              <CollaborationUserItem key={user.userId} user={user} />
            ))}
          </div>

          {voiceUsers.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 mb-3">
                <img src="/icons/volume.svg" className="h-4 w-4 text-muted-foreground" alt="volume" />
                <span className="text-sm font-medium">Voice Chat</span>
                <Badge variant="secondary" className="ml-auto">
                  {voiceUsers.length} in voice
                </Badge>
              </div>
              <div className="space-y-2">
                {voiceUsers.map((user) => (
                  <div key={`voice-${user.userId}`} className="flex items-center gap-3">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={`/abstract-geometric-shapes.png?height=24&width=24&query=${user.userName}`} />
                      <AvatarFallback className="text-xs">{user.userName.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm flex-1">{user.userName}</span>
                    <AudioVisualizer userId={user.userId} className="text-green-500" height={16} barCount={4} />
                    <VoiceStatusIndicator userId={user.userId} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface CollaborationUserItemProps {
  user: CollaborationUser
}

function CollaborationUserItem({ user }: CollaborationUserItemProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <Avatar className="h-8 w-8">
          <AvatarImage src={`/abstract-geometric-shapes.png?height=32&width=32&query=${user.userName}`} />
          <AvatarFallback className="text-sm" style={{ backgroundColor: user.color, color: "white" }}>
            {user.userName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        {/* Status indicators */}
        <div className="absolute -bottom-1 -right-1 flex gap-1">
          {user.isInVoice && <VoiceStatusIndicator userId={user.userId} size="sm" />}
          {user.cursor && (
            <div className="w-2 h-2 rounded-full border border-background" style={{ backgroundColor: user.color }} />
          )}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{user.userName}</span>
          {user.isEditing && (
            <Badge variant="secondary" className="h-4 px-1 text-xs animate-pulse">
              Editing
            </Badge>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          {user.isInVoice && "In voice • "}
          {user.cursor ? "Active" : "Away"}
        </div>
      </div>

      {user.isInVoice && (
        <AudioVisualizer userId={user.userId} className="text-muted-foreground" height={12} barCount={3} />
      )}
    </div>
  )
}
