declare global {
  interface Window {
    YT: {
      Player: any;
      loaded: number;
    };
    onYouTubeIframeAPIReady: () => void;
  }
}

export class YouTubePlayerService {
  private static player: any;
  private static isAPILoaded = false;
  private static playerReady = false;
  private static initPromise: Promise<void> | null = null;

  static async initialize(): Promise<void> {
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve) => {
      // Load YouTube IFrame API
      if (!this.isAPILoaded) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
        this.isAPILoaded = true;
      }

      window.onYouTubeIframeAPIReady = () => {
        this.player = new window.YT.Player('youtube-player', {
          height: '0',
          width: '0',
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
          },
          events: {
            onReady: () => {
              this.playerReady = true;
              resolve();
            },
          },
        });
      };
    });

    return this.initPromise;
  }

  static async playAudio(videoId: string): Promise<void> {
    if (!this.playerReady) {
      await this.initialize();
    }

    return new Promise((resolve, reject) => {
      try {
        this.player.loadVideoById({
          videoId,
          suggestedQuality: 'small',
        });
        
        // Set volume to max since we're using it for audio
        this.player.setVolume(100);
        this.player.playVideo();
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  static pauseAudio(): void {
    if (this.playerReady) {
      this.player.pauseVideo();
    }
  }

  static resumeAudio(): void {
    if (this.playerReady) {
      this.player.playVideo();
    }
  }

  static stopAudio(): void {
    if (this.playerReady) {
      this.player.stopVideo();
    }
  }

  static setVolume(volume: number): void {
    if (this.playerReady) {
      this.player.setVolume(Math.max(0, Math.min(100, volume)));
    }
  }

  static getCurrentTime(): number {
    return this.playerReady ? this.player.getCurrentTime() : 0;
  }

  static getDuration(): number {
    return this.playerReady ? this.player.getDuration() : 0;
  }

  static seekTo(seconds: number): void {
    if (this.playerReady) {
      this.player.seekTo(seconds, true);
    }
  }
}
