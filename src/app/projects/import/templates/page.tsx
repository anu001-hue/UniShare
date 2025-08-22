"use client"

import { useGetBackground } from "@/hooks/use-get-background"
import { TopBar } from "../../_components/top-bar"
import { TemplatesProvider } from "./_context/context"
import { TemplatesBrowser } from "./_components/browser"

const Page = () => {
  const backgroundUrl = useGetBackground("create")

  return (
    <TemplatesProvider>
      <div
        className="w-screen h-screen flex flex-col"
        style={{
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundImage: `url(${backgroundUrl})`,
        }}
      >
        <TopBar />
        <div className="flex items-center justify-center overflow-hidden max-w-7xl mx-auto w-full flex-1 p-6">
          <TemplatesBrowser />
        </div>
      </div>
    </TemplatesProvider>
  )
}

export default Page
