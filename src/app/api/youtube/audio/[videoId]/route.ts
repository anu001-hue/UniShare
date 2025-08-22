import { YouTubeService } from "@/lib/youtube/youtube-service"
import { NextRequest, NextResponse } from "next/server"

export const runtime = 'nodejs'

export async function GET(
  req: NextRequest,
  context: Promise<{ params: { videoId: string } }>
) {
  try {
    const { params } = await context;
    const videoId = params.videoId;

    if (!videoId || typeof videoId !== 'string') {
      return NextResponse.json(
        { error: "Invalid or missing video ID" },
        { status: 400 }
      );
    }

    const audioUrl = await YouTubeService.getCachedAudioUrl(videoId);
    return NextResponse.json({ audioUrl });
  } catch (error) {
    console.error("Audio API error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to get audio URL";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
