"use client"

import { env } from "@/env"
import { useGetBackground } from "@/hooks/use-get-background"
import { Card, CardDescription, CardHeader, CardTitle } from "@elyrax/ui/card"
import { Icons } from "@elyrax/ui/icons"
import { useRouter } from "next/navigation"
import { TopBar } from "../_components/top-bar"

const Page = () => {
  const router = useRouter()
  const handleCardClick = (type: "local" | "github" | "figma" | "templates") => {
    router.push(`/projects/import/${type}`)
  }
  const backgroundUrl = useGetBackground("create")

  return (
    <div
      className="w-screen h-screen flex flex-col"
      style={{
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundImage: `url(${backgroundUrl})`,
      }}
    >
      <TopBar />
      <div className="flex items-center justify-center overflow-hidden max-w-6xl mx-auto w-full flex-1 gap-6 p-6 select-none">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
          <Card
            className={`w-full h-64 cursor-pointer transition-all duration-200 bg-background/80 backdrop-blur-xl hover:shadow-lg hover:scale-[1.02] border-[0.5px] border-foreground-tertiary/50`}
            onClick={() => handleCardClick("local")}
            tabIndex={0}
            role="button"
            aria-label="Import local project"
          >
            <CardHeader className="flex flex-col justify-between h-full">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center select-none">
                <Icons.Upload className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <CardTitle className="text-title3">Import a Local Project</CardTitle>
                <CardDescription className="text-sm text-balance">
                  Select a directory from your computer to start working with your project in Onlook.
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
          <Card
            className={`w-full h-64 ${!env.NEXT_PUBLIC_FEATURE_GITHUB_IMPORT ? "pointer-events-none opacity-100 cursor-not-allowed bg-background-tertiary/10" : "bg-background/80"} backdrop-blur-xl transition-all duration-200 hover:shadow-lg hover:scale-[1.02] border-[0.5px] border-foreground-tertiary/50`}
            onClick={() => handleCardClick("github")}
            tabIndex={0}
            role="button"
            aria-label="Connect to GitHub"
          >
            <CardHeader
              className={`flex flex-col justify-between h-full ${!env.NEXT_PUBLIC_FEATURE_GITHUB_IMPORT ? "opacity-30" : ""}`}
            >
              <div className="flex flex-row justify-between w-full">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center select-none">
                  <Icons.GitHubLogo className="w-6 h-6 text-primary" />
                </div>
                {!env.NEXT_PUBLIC_FEATURE_GITHUB_IMPORT && (
                  <div className="flex items-center gap-2 bg-primary/10 rounded-full px-3 py-1 w-fit h-6">
                    <p className="text-mini uppercase text-foreground-secondary">Coming Soon</p>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <CardTitle className="text-title3">Import from GitHub</CardTitle>
                <CardDescription className="text-sm text-balance text-foreground-secondary">
                  Connect your GitHub account to access and work with your repositories
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
          <Card
            className="w-full h-64 cursor-pointer transition-all duration-200 bg-background/80 backdrop-blur-xl hover:shadow-lg hover:scale-[1.02] border-[0.5px] border-foreground-tertiary/50"
            onClick={() => handleCardClick("figma")}
            tabIndex={0}
            role="button"
            aria-label="Import from Figma"
          >
            <CardHeader className="flex flex-col justify-between h-full">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center select-none">
                <img src="/assets/figma-icon.svg" alt="Figma" className="w-6 h-6" />
                </div>
              <div className="space-y-2">
                <CardTitle className="text-title3">Import from Figma</CardTitle>
                <CardDescription className="text-sm text-balance text-foreground-secondary">
                  Connect your Figma account to import designs and convert them to code
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
          <Card
            className="w-full h-64 cursor-pointer transition-all duration-200 bg-background/80 backdrop-blur-xl hover:shadow-lg hover:scale-[1.02] border-[0.5px] border-foreground-tertiary/50"
            onClick={() => handleCardClick("templates")}
            tabIndex={0}
            role="button"
            aria-label="Import from Templates"
          >
            <CardHeader className="flex flex-col justify-between h-full">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center select-none">
                <Icons.Layout className="w-6 h-6 text-primary" />
              </div>
              <div className="space-y-2">
                <CardTitle className="text-title3">Prebuilt Templates</CardTitle>
                <CardDescription className="text-sm text-balance text-foreground-secondary">
                  Choose from a curated collection of ready-to-use project templates
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Page
