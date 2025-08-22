"use client"

import { Button } from "@elyrax/ui/button"
import { Icons } from "@elyrax/ui/icons"
import { Input } from "@elyrax/ui/input"
import { cn } from "@elyrax/ui/utils"
import { observer } from "mobx-react-lite"
import { useEffect, useState, useRef, useCallback } from "react"
import { YouTubeService, YouTubeVideo } from "@/lib/youtube/youtube-service"

interface Track extends YouTubeVideo {
  progress?: number;
}

interface MusicPlayerProps {
  isOpen: boolean
  onClose: () => void
}

export const MusicPlayer = observer(({ isOpen, onClose }: MusicPlayerProps) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [tracks, setTracks] = useState<Track[]>([])
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [volume, setVolume] = useState(100)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const progressInterval = useRef<NodeJS.Timeout>()
  const playerInitialized = useRef(false)

  // Initialize YouTube Player
  useEffect(() => {
    const initPlayer = async () => {
      if (playerInitialized.current) return
      playerInitialized.current = true
      
      try {
        await YouTubeService.initPlayer('youtube-player')
        YouTubeService.setVolume(volume)

        // Set up event listeners
        YouTubeService.on('stateChange', (state) => {
          // YT.PlayerState.PLAYING = 1
          setIsPlaying(state === 1)
          
          // YT.PlayerState.ENDED = 0
          if (state === 0) {
            skipNext()
          }
        })

        YouTubeService.on('error', (error) => {
          console.error('YouTube player error:', error)
          setIsPlaying(false)
        })
      } catch (error) {
        console.error('Failed to initialize YouTube player:', error)
      }
    }

    initPlayer()

    // Update progress every second
    progressInterval.current = setInterval(() => {
      if (isPlaying) {
        const current = YouTubeService.getCurrentTime()
        const total = YouTubeService.getDuration()
        setCurrentTime(current)
        setDuration(total)
      }
    }, 1000)

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
      YouTubeService.stop()
    }
  }, [])

  // Search tracks using YouTube
  const searchTracks = useCallback(async () => {
    if (!searchQuery.trim()) return

    setIsLoading(true)
    try {
      const response = await fetch(
        `/api/youtube/search?q=${encodeURIComponent(searchQuery + " audio")}`,
      )
      const data = await response.json()
      setTracks(data.items)
      
      setTracks(formattedTracks)
    } catch (error) {
      console.error("Failed to search tracks:", error)
    } finally {
      setIsLoading(false)
    }
    })

  // Play track using YouTube Player
  const playTrack = useCallback(async (track: Track) => {
    try {
      await YouTubeService.loadVideo(track.id)
      setCurrentTrack(track)
      YouTubeService.play()
    } catch (error) {
      console.error("Error in playTrack:", error)
      setIsPlaying(false)
    }
  }, [])

  // Toggle play/pause
  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return

    if (isPlaying) {
      YouTubeService.pause()
    } else {
      YouTubeService.play()
    }
  }, [currentTrack, isPlaying])

  // Skip to next track
  const skipNext = useCallback(() => {
    if (!currentTrack || tracks.length === 0) return

    const currentIndex = tracks.findIndex((track) => track.id === currentTrack.id)
    const nextIndex = (currentIndex + 1) % tracks.length
    playTrack(tracks[nextIndex])
  }, [currentTrack, tracks, playTrack])

  // Skip to previous track
  const skipPrevious = useCallback(() => {
    if (!currentTrack || tracks.length === 0) return

    const currentIndex = tracks.findIndex((track) => track.id === currentTrack.id)
    const prevIndex = currentIndex === 0 ? tracks.length - 1 : currentIndex - 1
    playTrack(tracks[prevIndex])
  }, [currentTrack, tracks, playTrack])

  // Handle volume change
  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume)
    YouTubeService.setVolume(newVolume)
  }, [])

  // Handle seeking
  const handleSeek = useCallback((time: number) => {
    YouTubeService.seekTo(time)
    setCurrentTime(time)
  }, [])

  if (!isOpen) return null

  return (
    <div className="absolute top-12 right-0 w-96 bg-background border border-border rounded-lg shadow-lg z-50 p-4">
      {/* Hidden YouTube Player */}
      <div id="youtube-player" style={{ display: 'none' }} />

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium">YouTube Music Player</h3>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
          <img src="/icons/x.svg" alt="Close" className="h-4 w-4" />
        </Button>
      </div>

      {/* Search */}
      <div className="flex gap-2 mb-4">
        <Input
          placeholder="Search for songs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && searchTracks()}
          className="text-xs"
        />
        <Button size="sm" onClick={searchTracks} disabled={isLoading}>
          {isLoading ? <img src="/icons/loader.svg" alt="Loading" className="h-4 w-4 animate-spin" /> : <img src="/icons/search.svg" alt="Search" className="h-4 w-4" />}
        </Button>
      </div>

      {/* Current Track */}
      {currentTrack && (
        <div className="bg-muted/50 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-3">
            <img
              src={currentTrack.thumbnail}
              alt={currentTrack.title}
              className="w-12 h-12 rounded"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentTrack.title}</p>
              <p className="text-xs text-muted-foreground truncate">
                {currentTrack.artist}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{Math.floor(currentTime)}s</span>
              <div className="flex-1 h-1 bg-muted rounded-full">
                <div
                  className="h-full bg-primary rounded-full cursor-pointer"
                  style={{
                    width: `${duration ? (currentTime / duration) * 100 : 0}%`
                  }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    const pos = (e.clientX - rect.left) / rect.width
                    handleSeek(pos * duration)
                  }}
                />
              </div>
              <span>{Math.floor(duration)}s</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-2 mt-3">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={skipPrevious}>
              <img src="/icons/skip-backward.svg" alt="Previous" className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={togglePlayPause}>
              {isPlaying ? 
                <img src="/icons/pause.svg" alt="Pause" className="h-4 w-4" /> : 
                <img src="/icons/play.svg" alt="Play" className="h-4 w-4" />
              }
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={skipNext}>
              <img src="/icons/skip-forward.svg" alt="Next" className="h-4 w-4" />
            </Button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2 mt-2">
            <img src="/icons/volume-2.svg" alt="Volume" className="h-4 w-4 text-muted-foreground" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="flex-1 h-1 bg-muted rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
            />
          </div>
        </div>
      )}

      {/* Track List */}
      <div className="max-h-64 overflow-y-auto space-y-2">
        {tracks.map((track) => (
          <div
            key={track.id}
            className={cn(
              "flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors",
              currentTrack?.id === track.id && "bg-muted"
            )}
            onClick={() => playTrack(track)}
          >
            <img
              src={track.thumbnail}
              alt={track.title}
              className="w-8 h-8 rounded"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{track.title}</p>
              <p className="text-xs text-muted-foreground truncate">
                {track.artist}
              </p>
            </div>
            <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0">
              {currentTrack?.id === track.id && isPlaying ? (
                <img src="/icons/pause.svg" alt="Pause" className="h-3 w-3" />
              ) : (
                <img src="/icons/play.svg" alt="Play" className="h-3 w-3" />
              )}
            </Button>
          </div>
        ))}
      </div>

      {tracks.length === 0 && searchQuery && !isLoading && (
        <p className="text-xs text-muted-foreground text-center py-4">
          No tracks found. Try a different search term.
        </p>
      )}

      {tracks.length === 0 && !searchQuery && !isLoading && (
        <p className="text-xs text-muted-foreground text-center py-4">
          Search for songs to start playing music.
        </p>
      )}
    </div>
  )
})