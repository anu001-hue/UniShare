export interface VoiceUser {
  userId: string
  userName: string
  isMuted: boolean
  isSpeaking: boolean
  audioLevel: number
}

export interface VoiceServiceEvents {
  userJoined: (user: VoiceUser) => void
  userLeft: (userId: string) => void
  userMuted: (userId: string, isMuted: boolean) => void
  speakingChanged: (userId: string, isSpeaking: boolean) => void
  audioLevelChanged: (userId: string, level: number) => void
  connectionStateChanged: (state: "connecting" | "connected" | "disconnected" | "failed") => void
}

export class VoiceCollaborationService {
  private peerConnection: RTCPeerConnection | null = null
  private localStream: MediaStream | null = null
  private remoteStreams: Map<string, MediaStream> = new Map()
  private voiceUsers: Map<string, VoiceUser> = new Map()
  private eventCallbacks: Map<keyof VoiceServiceEvents, Set<Function>> = new Map()
  private isConnected = false
  private isMuted = false
  private currentUser: { id: string; name: string } | null = null
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private dataArray: Uint8Array | null = null
  private animationFrame: number | null = null

  // WebRTC configuration
  private readonly rtcConfig: RTCConfiguration = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }],
  }

  async initialize(user: { id: string; name: string }) {
    this.currentUser = user

    try {
      // Request microphone access
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      })

      // Set up audio analysis for speaking detection
      await this.setupAudioAnalysis()

      // Add current user to voice users
      this.voiceUsers.set(user.id, {
        userId: user.id,
        userName: user.name,
        isMuted: false,
        isSpeaking: false,
        audioLevel: 0,
      })

      console.log("[v0] Voice service initialized successfully")
      this.emitEvent("connectionStateChanged", "connected")

      return true
    } catch (error) {
      console.error("[v0] Failed to initialize voice service:", error)
      this.emitEvent("connectionStateChanged", "failed")
      return false
    }
  }

  async connect(projectId: string) {
    if (!this.localStream || !this.currentUser) {
      throw new Error("Voice service not initialized")
    }

    this.emitEvent("connectionStateChanged", "connecting")

    try {
      // Create peer connection
      this.peerConnection = new RTCPeerConnection(this.rtcConfig)

      // Add local stream to peer connection
      this.localStream.getTracks().forEach((track) => {
        if (this.peerConnection && this.localStream) {
          this.peerConnection.addTrack(track, this.localStream)
        }
      })

      // Handle remote streams
      this.peerConnection.ontrack = (event) => {
        const [remoteStream] = event.streams
        const userId = "remote-user" // This would come from signaling in a real implementation
        this.remoteStreams.set(userId, remoteStream)

        // Create audio element for remote stream
        const audio = new Audio()
        audio.srcObject = remoteStream
        audio.play()
      }

      // Handle connection state changes
      this.peerConnection.onconnectionstatechange = () => {
        if (this.peerConnection) {
          const state = this.peerConnection.connectionState
          console.log("[v0] WebRTC connection state:", state)

          if (state === "connected") {
            this.isConnected = true
            this.emitEvent("connectionStateChanged", "connected")
          } else if (state === "disconnected" || state === "failed") {
            this.isConnected = false
            this.emitEvent("connectionStateChanged", state === "failed" ? "failed" : "disconnected")
          }
        }
      }

      // In a real implementation, you would use a signaling server here
      // For now, we'll simulate a successful connection
      this.isConnected = true
      this.emitEvent("connectionStateChanged", "connected")

      return true
    } catch (error) {
      console.error("[v0] Failed to connect voice service:", error)
      this.emitEvent("connectionStateChanged", "failed")
      return false
    }
  }

  async disconnect() {
    // Stop audio analysis
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }

    // Close audio context
    if (this.audioContext) {
      await this.audioContext.close()
      this.audioContext = null
    }

    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop())
      this.localStream = null
    }

    // Close peer connection
    if (this.peerConnection) {
      this.peerConnection.close()
      this.peerConnection = null
    }

    // Clear remote streams
    this.remoteStreams.clear()
    this.voiceUsers.clear()

    this.isConnected = false
    this.emitEvent("connectionStateChanged", "disconnected")
  }

  toggleMute(): boolean {
    if (!this.localStream || !this.currentUser) return false

    this.isMuted = !this.isMuted

    // Mute/unmute audio tracks
    this.localStream.getAudioTracks().forEach((track) => {
      track.enabled = !this.isMuted
    })

    // Update user state
    const user = this.voiceUsers.get(this.currentUser.id)
    if (user) {
      user.isMuted = this.isMuted
      this.voiceUsers.set(this.currentUser.id, user)
    }

    this.emitEvent("userMuted", this.currentUser.id, this.isMuted)

    return this.isMuted
  }

  getActiveUsers(): VoiceUser[] {
    return Array.from(this.voiceUsers.values())
  }

  getSpeakingCount(): number {
    return Array.from(this.voiceUsers.values()).filter((user) => user.isSpeaking).length
  }

  isUserMuted(): boolean {
    return this.isMuted
  }

  isServiceConnected(): boolean {
    return this.isConnected
  }

  // Event subscription methods
  on<K extends keyof VoiceServiceEvents>(event: K, callback: VoiceServiceEvents[K]): () => void {
    if (!this.eventCallbacks.has(event)) {
      this.eventCallbacks.set(event, new Set())
    }
    this.eventCallbacks.get(event)!.add(callback)

    return () => {
      this.eventCallbacks.get(event)?.delete(callback)
    }
  }

  private async setupAudioAnalysis() {
    if (!this.localStream) return

    try {
      this.audioContext = new AudioContext()
      const source = this.audioContext.createMediaStreamSource(this.localStream)
      this.analyser = this.audioContext.createAnalyser()

      this.analyser.fftSize = 256
      this.analyser.smoothingTimeConstant = 0.8

      source.connect(this.analyser)

      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)

      // Start audio level monitoring
      this.monitorAudioLevel()
    } catch (error) {
      console.error("[v0] Failed to setup audio analysis:", error)
    }
  }

  private monitorAudioLevel() {
    if (!this.analyser || !this.dataArray || !this.currentUser) return

    this.analyser.getByteFrequencyData(this.dataArray)

    // Calculate average audio level
    const average = this.dataArray.reduce((sum, value) => sum + value, 0) / this.dataArray.length
    const normalizedLevel = average / 255

    // Determine if user is speaking (threshold-based)
    const isSpeaking = normalizedLevel > 0.01 && !this.isMuted

    // Update user state
    const user = this.voiceUsers.get(this.currentUser.id)
    if (user) {
      const wasSpeak = user.isSpeaking
      user.isSpeaking = isSpeaking
      user.audioLevel = normalizedLevel
      this.voiceUsers.set(this.currentUser.id, user)

      // Emit events if speaking state changed
      if (wasSpeak !== isSpeaking) {
        this.emitEvent("speakingChanged", this.currentUser.id, isSpeaking)
      }

      this.emitEvent("audioLevelChanged", this.currentUser.id, normalizedLevel)
    }

    // Continue monitoring
    this.animationFrame = requestAnimationFrame(() => this.monitorAudioLevel())
  }

  private emitEvent<K extends keyof VoiceServiceEvents>(event: K, ...args: Parameters<VoiceServiceEvents[K]>) {
    const callbacks = this.eventCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          ;(callback as any)(...args)
        } catch (error) {
          console.error(`[v0] Error in voice service event callback for ${event}:`, error)
        }
      })
    }
  }
}

// Singleton instance
export const voiceService = new VoiceCollaborationService()
