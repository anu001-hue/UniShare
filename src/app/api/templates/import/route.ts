import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { templateId, githubUrl, name } = await request.json()

    if (!templateId || !githubUrl || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = createClient()

    // Get the current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Create a sandbox from the template
    const sandboxResponse = await fetch(`${process.env.CSB_API_URL}/sandboxes/fork`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.CSB_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        git: {
          repo: githubUrl.replace("https://github.com/", ""),
          branch: "main",
          path: "/",
        },
      }),
    })

    if (!sandboxResponse.ok) {
      throw new Error("Failed to create sandbox from template")
    }

    const sandboxData = await sandboxResponse.json()

    // Create project in database
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        name: `${name} (Template)`,
        user_id: user.id,
        sandbox_id: sandboxData.id,
        template_id: templateId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (projectError) {
      throw new Error("Failed to create project")
    }

    return NextResponse.json({
      projectId: project.id,
      sandboxId: sandboxData.id,
    })
  } catch (error) {
    console.error("Template import error:", error)
    return NextResponse.json({ error: "Failed to import template" }, { status: 500 })
  }
}
