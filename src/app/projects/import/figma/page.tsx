"use client"

import { FigmaImportProvider } from "./_context/context"
import { Connect } from "./_components/connect"
import { Setup } from "./_components/setup"
import { Finalizing } from "./_components/finalizing"
import { useFigmaImport } from "./_context/context"
import { useGetBackground } from "@/hooks/use-get-background"
import { TopBar } from "../../_components/top-bar"

const FigmaImportContent = () => {
  const { step } = useFigmaImport()
  const backgroundUrl = useGetBackground("create")

  const renderStep = () => {
    switch (step) {
      case "connect":
        return <Connect />
      case "setup":
        return <Setup />
      case "finalizing":
        return <Finalizing />
      default:
        return <Connect />
    }
  }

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
      <div className="flex items-center justify-center flex-1 p-6">{renderStep()}</div>
    </div>
  )
}

const Page = () => {
  return (
    <FigmaImportProvider>
      <FigmaImportContent />
    </FigmaImportProvider>
  )
}

export default Page
