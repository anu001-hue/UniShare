"use client"

import { useState } from "react"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@elyrax/ui/avatar"
import { Textarea } from "@elyrax/ui/textarea"
import { cn } from "@elyrax/ui/utils"
import { commentService, type CommentThread, type Comment } from "@/lib/collaboration/comment-service"
import { formatDistanceToNow } from "date-fns"

interface CommentThreadProps {
  thread: CommentThread
  onClose?: () => void
  className?: string
}

export function CommentThreadComponent({ thread, onClose, className }: CommentThreadProps) {
  const [isReplying, setIsReplying] = useState(false)
  const [replyContent, setReplyContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleReply = async () => {
    if (!replyContent.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const success = await commentService.createComment(
        replyContent.trim(),
        thread.elementId,
        thread.position,
        thread.id,
      )

      if (success) {
        setReplyContent("")
        setIsReplying(false)
      }
    } catch (error) {
      console.error("[v0] Error creating reply:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResolve = async () => {
    if (thread.resolved) {
      await commentService.unresolveThread(thread.id)
    } else {
      await commentService.resolveThread(thread.id)
    }
  }

  const rootComment = thread.comments[0]
  const replies = thread.comments.slice(1)

  return (
    <div
      className={cn(
        "bg-background border border-border rounded-lg shadow-lg p-4 w-80 max-w-sm",
        thread.resolved && "opacity-75",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icons.MessageSquare className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{thread.resolved ? "Resolved" : "Open"}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleResolve}>
            {thread.resolved ? <Icons.RotateCcw className="h-3 w-3" /> : <Icons.Check className="h-3 w-3" />}
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
              <Icons.X className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Root Comment */}
      {rootComment && <CommentItem comment={rootComment} isRoot />}

      {/* Replies */}
      {replies.length > 0 && (
        <div className="ml-4 mt-3 space-y-3 border-l border-border pl-3">
          {replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} />
          ))}
        </div>
      )}

      {/* Reply Input */}
      {isReplying ? (
        <div className="mt-3 space-y-2">
          <Textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write a reply..."
            className="min-h-[60px] text-sm"
            autoFocus
          />
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleReply} disabled={!replyContent.trim() || isSubmitting}>
              {isSubmitting ? <Icons.LoadingSpinner className="h-3 w-3 animate-spin mr-1" /> : null}
              Reply
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsReplying(false)
                setReplyContent("")
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="mt-3 w-full justify-start text-muted-foreground"
          onClick={() => setIsReplying(true)}
        >
          <Icons.Reply className="h-3 w-3 mr-2" />
          Reply
        </Button>
      )}
    </div>
  )
}

interface CommentItemProps {
  comment: Comment
  isRoot?: boolean
}

function CommentItem({ comment, isRoot = false }: CommentItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleEdit = async () => {
    if (!editContent.trim() || isSubmitting) return

    setIsSubmitting(true)
    try {
      const success = await commentService.updateComment(comment.id, editContent.trim())
      if (success) {
        setIsEditing(false)
      }
    } catch (error) {
      console.error("[v0] Error updating comment:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this comment?")) {
      await commentService.deleteComment(comment.id)
    }
  }

  return (
    <div className={cn("space-y-2", !isRoot && "text-sm")}>
      {/* Author and timestamp */}
      <div className="flex items-center gap-2">
        <Avatar className="h-6 w-6">
          <AvatarImage src={comment.authorAvatar || "/placeholder.svg"} />
          <AvatarFallback className="text-xs">{comment.authorName.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="font-medium text-sm">{comment.authorName}</span>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
        </span>
      </div>

      {/* Content */}
      {isEditing ? (
        <div className="space-y-2">
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="min-h-[60px] text-sm"
            autoFocus
          />
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleEdit} disabled={!editContent.trim() || isSubmitting}>
              {isSubmitting ? <Icons.LoadingSpinner className="h-3 w-3 animate-spin mr-1" /> : null}
              Save
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsEditing(false)
                setEditContent(comment.content)
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="group relative">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{comment.content}</p>

          {/* Action buttons */}
          <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsEditing(true)}>
                <Icons.Edit className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-destructive hover:text-destructive"
                onClick={handleDelete}
              >
                <Icons.Trash className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
