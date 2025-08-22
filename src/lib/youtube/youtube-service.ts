import { google } from 'googleapis';

// Initialize YouTube API client
const youtube = google.youtube({
  version: 'v3',
  auth: process.env.NEXT_PUBLIC_YOUTUBE_API_KEY
});

export interface YouTubeVideo {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  duration: string;
}

class YouTubeAPIService {
  private static instance: YouTubeAPIService;
  private player: any = null;
  private playerReady = false;
  private playerInitPromise: Promise<void> | null = null;
  private eventListeners: { [key: string]: Array<(data?: any) => void> } = {};

  private constructor() {
    // Private constructor to enforce singleton
  }

  static getInstance(): YouTubeAPIService {
    if (!YouTubeAPIService.instance) {
      YouTubeAPIService.instance = new YouTubeAPIService();
    }
    return YouTubeAPIService.instance;
  }

  private loadYouTubeAPI(): Promise<void> {
    return new Promise((resolve) => {
      // If the API is already loaded, resolve immediately
      if (window.YT) {
        resolve();
        return;
      }

      // Load the IFrame Player API code asynchronously
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

      window.onYouTubeIframeAPIReady = () => {
        resolve();
      };
    });
  }

  async initPlayer(elementId: string): Promise<void> {
    if (this.playerInitPromise) return this.playerInitPromise;

    this.playerInitPromise = new Promise(async (resolve) => {
      await this.loadYouTubeAPI();

      this.player = new window.YT.Player(elementId, {
        height: '0',
        width: '0',
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          enablejsapi: 1,
          modestbranding: 1,
          playsinline: 1,
          rel: 0
        },
        events: {
          onReady: () => {
            this.playerReady = true;
            this.emit('ready');
            resolve();
          },
          onStateChange: (event: any) => {
            this.emit('stateChange', event.data);
          },
          onError: (event: any) => {
            this.emit('error', event.data);
          }
        }
      });
    });

    return this.playerInitPromise;
  }

  // Event handling
  on(event: string, callback: (data?: any) => void): void {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event].push(callback);
  }

  off(event: string, callback: (data?: any) => void): void {
    if (!this.eventListeners[event]) return;
    this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
  }

  private emit(event: string, data?: any): void {
    if (!this.eventListeners[event]) return;
    this.eventListeners[event].forEach(callback => callback(data));
  }

  // Player controls
  async loadVideo(videoId: string): Promise<void> {
    if (!this.playerReady) {
      throw new Error('Player not ready');
    }
    this.player.loadVideoById(videoId);
  }

  play(): void {
    if (this.playerReady) {
      this.player.playVideo();
    }
  }

  pause(): void {
    if (this.playerReady) {
      this.player.pauseVideo();
    }
  }

  stop(): void {
    if (this.playerReady) {
      this.player.stopVideo();
    }
  }

  setVolume(volume: number): void {
    if (this.playerReady) {
      this.player.setVolume(Math.max(0, Math.min(100, volume)));
    }
  }

  seekTo(seconds: number): void {
    if (this.playerReady) {
      this.player.seekTo(seconds, true);
    }
  }

  getCurrentTime(): number {
    return this.playerReady ? this.player.getCurrentTime() : 0;
  }

  getDuration(): number {
    return this.playerReady ? this.player.getDuration() : 0;
  }

  getState(): number {
    return this.playerReady ? this.player.getPlayerState() : -1;
  }

  // Search functionality
  static async searchVideos(query: string): Promise<YouTubeVideo[]> {
    try {
      const response = await youtube.search.list({
        part: ['snippet'],
        q: query,
        type: ['video'],
        videoCategoryId: '10', // Music category
        maxResults: 10,
        fields: 'items(id/videoId,snippet(title,channelTitle,thumbnails/default/url))'
      });

      return response.data.items?.map((item: any) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        channelTitle: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails.default.url,
        duration: '' // Duration will be fetched separately if needed
      })) || [];
    } catch (error) {
      console.error('YouTube search error:', error);
      throw new Error('Failed to search YouTube videos');
    }
  }
}

export const YouTubeService = YouTubeAPIService.getInstance();
