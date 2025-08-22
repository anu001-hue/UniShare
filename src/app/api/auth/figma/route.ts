import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    return NextResponse.redirect(new URL("/projects/import/figma?error=access_denied", request.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL("/projects/import/figma?error=no_code", request.url))
  }

  try {
    const supabase = createClient()

    // Exchange code for access token
    const tokenResponse = await fetch("https://www.figma.com/api/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.NEXT_PUBLIC_FIGMA_CLIENT_ID!,
        client_secret: process.env.FIGMA_CLIENT_SECRET!,
        redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/figma`,
        code,
        grant_type: "authorization_code",
      }),
    })

    const tokenData = await tokenResponse.json()

    if (!tokenResponse.ok) {
      throw new Error(tokenData.error || "Failed to exchange code for token")
    }

    // Get user info from Figma
    const userResponse = await fetch("https://api.figma.com/v1/me", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    })

    const userData = await userResponse.json()

    if (!userResponse.ok) {
      throw new Error("Failed to get user info from Figma")
    }

    // Store the token in the user's session or database
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      await supabase.from("user_integrations").upsert({
        user_id: user.id,
        provider: "figma",
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token,
        figma_user_id: userData.id,
        figma_email: userData.email,
        expires_at: tokenData.expires_in ? new Date(Date.now() + tokenData.expires_in * 1000) : null,
      })
    }

    return NextResponse.redirect(new URL("/projects/import/figma?step=setup", request.url))
  } catch (error) {
    console.error("Figma OAuth error:", error)
    return NextResponse.redirect(new URL("/projects/import/figma?error=oauth_failed", request.url))
  }
}
