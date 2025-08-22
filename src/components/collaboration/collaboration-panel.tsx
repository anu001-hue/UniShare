"use client"

import { useState } from "react"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@elyrax/ui/tabs"
import { Badge } from "@elyrax/ui/badge"
import { ScrollArea } from "@elyrax/ui/scroll-area"
import { CollaborationStatus } from "./collaboration-status"
import { VoiceUserList } from "./voice-user-list"
import { CommentThreadComponent } from "./comment-thread"
import { commentService, type CommentThread } from "@/lib/collaboration/comment-service"
import { useEffect } from "react"

interface CollaborationPanelProps {
  projectId: string
  user: { id: string; name: string }
  className?: string
}

export function CollaborationPanel({ projectId, user, className }: CollaborationPanelProps) {
  const [commentThreads, setCommentThreads] = useState<CommentThread[]>([])
  const [activeTab, setActiveTab] = useState("overview")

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

  const unresolvedComments = commentThreads.filter((thread) => !thread.resolved)
  const resolvedComments = commentThreads.filter((thread) => thread.resolved)

  return (
    <div className={className}>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="text-xs">
            Overview
          </TabsTrigger>
          <TabsTrigger value="comments" className="text-xs relative">
            Comments
            {unresolvedComments.length > 0 && (
              <Badge variant="secondary" className="ml-1 h-4 px-1 text-xs">
                {unresolvedComments.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="voice" className="text-xs">
            Voice
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <img src="/icons/user.svg" className="h-4 w-4 text-muted-foreground" alt="users" />
              <span className="text-sm font-medium">Team Collaboration</span>
            </div>

            <CollaborationStatus />

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-semibold">{commentThreads.length}</div>
                <div className="text-xs text-muted-foreground">Total Comments</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="text-lg font-semibold">{unresolvedComments.length}</div>
                <div className="text-xs text-muted-foreground">Open Threads</div>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="w-full bg-transparent"
              onClick={() => setActiveTab("comments")}
            >
              <img src="/icons/message.svg" className="h-4 w-4 mr-2" alt="message" />
              View All Comments
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="comments" className="mt-4">
          <ScrollArea className="h-[400px]">
            <div className="space-y-4">
              {unresolvedComments.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <img src="/icons/message.svg" className="h-4 w-4 text-muted-foreground" alt="message" />
                    <span className="text-sm font-medium">Open Comments</span>
                    <Badge variant="secondary">{unresolvedComments.length}</Badge>
                  </div>
                  <div className="space-y-3">
                    {unresolvedComments.map((thread) => (
                      <CommentThreadComponent key={thread.id} thread={thread} />
                    ))}
                  </div>
                </div>
              )}

              {resolvedComments.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <img src="/icons/check.svg" className="h-4 w-4 text-muted-foreground" alt="check" />
                    <span className="text-sm font-medium">Resolved Comments</span>
                    <Badge variant="outline">{resolvedComments.length}</Badge>
                  </div>
                  <div className="space-y-3">
                    {resolvedComments.map((thread) => (
                      <CommentThreadComponent key={thread.id} thread={thread} />
                    ))}
                  </div>
                </div>
              )}

              {commentThreads.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <img src="/icons/message.svg" className="h-8 w-8 mx-auto mb-2 opacity-50" alt="message" />
                  <p className="text-sm">No comments yet</p>
                  <p className="text-xs">Click anywhere on the canvas to add a comment</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="voice" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src="/icons/volume.svg" className="h-4 w-4 text-muted-foreground" alt="volume" />
              <span className="text-sm font-medium">Voice Collaboration</span>
            </div>

            <VoiceUserList />

            <div className="text-xs text-muted-foreground">
              Voice chat allows real-time communication with your team members while working on the project.
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
