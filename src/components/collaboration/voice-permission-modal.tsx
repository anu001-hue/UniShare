"use client"

import { useState } from "react"
import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@elyrax/ui/dialog"

interface VoicePermissionModalProps {
  isOpen: boolean
  onClose: () => void
  onAllow: () => Promise<void>
  onDeny: () => void
}

export function VoicePermissionModal({ isOpen, onClose, onAllow, onDeny }: VoicePermissionModalProps) {
  const [isAllowing, setIsAllowing] = useState(false)

  const handleAllow = async () => {
    setIsAllowing(true)
    try {
      await onAllow()
    } catch (error) {
      console.error("[v0] Error allowing microphone access:", error)
    } finally {
      setIsAllowing(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <img src="/icons/mic.svg" className="h-5 w-5" alt="microphone" />
            Microphone Access Required
          </DialogTitle>
          <DialogDescription className="space-y-2">
            <p>To join voice chat and collaborate with your team, we need access to your microphone.</p>
            <div className="bg-muted p-3 rounded-lg space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <img src="/icons/shield.svg" className="h-4 w-4 text-green-600" alt="shield" />
                <span>Your audio is processed locally</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <img src="/icons/lock.svg" className="h-4 w-4 text-green-600" alt="lock" />
                <span>You can mute/unmute at any time</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <img src="/icons/user.svg" className="h-4 w-4 text-green-600" alt="users" />
                <span>Only shared with team members</span>
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onDeny}>
            Not Now
          </Button>
          <Button onClick={handleAllow} disabled={isAllowing}>
            {isAllowing ? (
              <>
                <Icons.LoadingSpinner className="h-4 w-4 animate-spin mr-2" />
                Requesting Access...
              </>
            ) : (
              <>
                <img src="/icons/mic.svg" className="h-4 w-4 mr-2" alt="microphone" />
                Allow Microphone
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
