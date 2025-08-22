"use client"

import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Tooltip, TooltipContent, TooltipTrigger } from "@elyrax/ui/tooltip"
import { observer } from "mobx-react-lite"
import { useState } from "react"
import { MusicPlayer } from "./music-player"

export const MusicButton = observer(() => {
  const [isPlayerOpen, setIsPlayerOpen] = useState(false)

  return (
    <div className="relative">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8" onClick={() => setIsPlayerOpen(!isPlayerOpen)}>
            <img src="/icons/music.svg" alt="Music" className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Music Player</TooltipContent>
      </Tooltip>

      <MusicPlayer isOpen={isPlayerOpen} onClose={() => setIsPlayerOpen(false)} />
    </div>
  )
})
