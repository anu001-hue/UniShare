import { YouTubeService } from "@/lib/youtube/youtube-service"
import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  try {
    const searchParams = new URL(req.url).searchParams
    const query = searchParams.get("q")

    if (!query) {
      return NextResponse.json(
        { error: "Search query is required" },
        { status: 400 }
      )
    }

    const results = await YouTubeService.searchVideos(query)
    return NextResponse.json({ items: results })
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json(
      { error: "Failed to search videos" },
      { status: 500 }
    )
  }
}
