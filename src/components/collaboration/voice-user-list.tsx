"use client"

import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@elyrax/ui/avatar"
import { Badge } from "@elyrax/ui/badge"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Popover, PopoverContent, PopoverTrigger } from "@elyrax/ui/popover"
import { cn } from "@elyrax/ui/utils"
import { collaborationManager, type CollaborationUser } from "@/lib/collaboration/collaboration-manager"

interface VoiceUserListProps {
  className?: string
}

export function VoiceUserList({ className }: VoiceUserListProps) {
  const [users, setUsers] = useState<CollaborationUser[]>([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const unsubscribe = collaborationManager.onUsersChanged((collaborationUsers) => {
      setUsers(collaborationUsers.filter((user) => user.isInVoice))
    })

    // Initialize with current users
    setUsers(collaborationManager.getCollaborationUsers().filter((user) => user.isInVoice))

    return unsubscribe
  }, [])

  const voiceUsers = users.filter((user) => user.isInVoice)
  const speakingUsers = voiceUsers.filter((user) => user.voiceData?.isSpeaking)

  if (voiceUsers.length === 0) {
    return null
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("gap-2", className)}>
          <Icons.Users className="h-4 w-4" />
          <span>{voiceUsers.length}</span>
          {speakingUsers.length > 0 && (
            <Badge variant="secondary" className="h-4 px-1 text-xs animate-pulse">
              {speakingUsers.length}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Icons.Volume2 className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">Voice Chat</span>
            <Badge variant="secondary" className="ml-auto">
              {voiceUsers.length} users
            </Badge>
          </div>

          <div className="space-y-3">
            {voiceUsers.map((user) => (
              <VoiceUserItem key={user.userId} user={user} />
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface VoiceUserItemProps {
  user: CollaborationUser
}

function VoiceUserItem({ user }: VoiceUserItemProps) {
  const voiceData = user.voiceData
  const isSpeaking = voiceData?.isSpeaking || false
  const isMuted = voiceData?.isMuted || false
  const audioLevel = voiceData?.audioLevel || 0

  return (
    <div className="flex items-center gap-3">
      {/* Avatar with speaking indicator */}
      <div className="relative">
        <Avatar className={cn("h-8 w-8", isSpeaking && "ring-2 ring-green-500 ring-offset-2")}>
          <AvatarImage src={`/abstract-geometric-shapes.png?height=32&width=32&query=${user.userName}`} />
          <AvatarFallback className="text-sm">{user.userName.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>

        {/* Audio level indicator */}
        {isSpeaking && (
          <div className="absolute -bottom-1 -right-1">
            <div className="flex items-center gap-0.5">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "w-1 bg-green-500 rounded-full transition-all duration-150",
                    audioLevel > (i + 1) * 0.33 ? "h-2" : "h-1",
                    audioLevel > (i + 1) * 0.33 ? "opacity-100" : "opacity-30",
                  )}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{user.userName}</span>
          {isSpeaking && (
            <Badge variant="secondary" className="h-4 px-1 text-xs animate-pulse">
              Speaking
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 mt-1">
          {isMuted ? (
            <Icons.MicOff className="h-3 w-3 text-red-500" />
          ) : (
            <Icons.Mic className="h-3 w-3 text-green-500" />
          )}
          <span className="text-xs text-muted-foreground">{isMuted ? "Muted" : "Unmuted"}</span>
        </div>
      </div>

      {/* Voice status indicator */}
      <div className="flex items-center gap-1">
        <div
          className={cn(
            "w-2 h-2 rounded-full",
            isSpeaking ? "bg-green-500 animate-pulse" : isMuted ? "bg-red-500" : "bg-gray-400",
          )}
        />
      </div>
    </div>
  )
}
