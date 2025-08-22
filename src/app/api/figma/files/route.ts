import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user's Figma integration
    const { data: integration } = await supabase
      .from("user_integrations")
      .select("access_token")
      .eq("user_id", user.id)
      .eq("provider", "figma")
      .single()

    if (!integration?.access_token) {
      return NextResponse.json({ error: "Figma not connected" }, { status: 400 })
    }

    // Fetch user's Figma files
    const response = await fetch("https://api.figma.com/v1/files", {
      headers: {
        Authorization: `Bearer ${integration.access_token}`,
      },
    })

    if (!response.ok) {
      throw new Error("Failed to fetch Figma files")
    }

    const data = await response.json()

    return NextResponse.json({
      files: data.files || [],
    })
  } catch (error) {
    console.error("Error fetching Figma files:", error)
    return NextResponse.json({ error: "Failed to fetch Figma files" }, { status: 500 })
  }
}
