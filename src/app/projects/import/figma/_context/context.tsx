"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { api } from "@/trpc/react"

type FigmaImportStep = "connect" | "setup" | "finalizing"

interface FigmaFile {
  key: string
  name: string
  thumbnail_url: string
  last_modified: string
}

interface FigmaImportContextType {
  step: FigmaImportStep
  setStep: (step: FigmaImportStep) => void
  isConnected: boolean
  setIsConnected: (connected: boolean) => void
  files: FigmaFile[]
  setFiles: (files: FigmaFile[]) => void
  selectedFile: FigmaFile | null
  setSelectedFile: (file: FigmaFile | null) => void
  isFinalizing: boolean
  setIsFinalizing: (finalizing: boolean) => void
  error: string | null
  setError: (error: string | null) => void
  importFile: () => Promise<void>
}

const FigmaImportContext = createContext<FigmaImportContextType | undefined>(undefined)

export const useFigmaImport = () => {
  const context = useContext(FigmaImportContext)
  if (!context) {
    throw new Error("useFigmaImport must be used within a FigmaImportProvider")
  }
  return context
}

export const FigmaImportProvider = ({ children }: { children: ReactNode }) => {
  const [step, setStep] = useState<FigmaImportStep>("connect")
  const [isConnected, setIsConnected] = useState(false)
  const [files, setFiles] = useState<FigmaFile[]>([])
  const [selectedFile, setSelectedFile] = useState<FigmaFile | null>(null)
  const [isFinalizing, setIsFinalizing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const createProject = api.projects.create.useMutation()

  const importFile = async () => {
    if (!selectedFile) return

    try {
      setIsFinalizing(true)
      setError(null)

      // Create project with Figma metadata
      const project = await createProject.mutateAsync({
        name: selectedFile.name,
        description: `Imported from Figma: ${selectedFile.name}`,
        figmaFileKey: selectedFile.key,
        figmaFileName: selectedFile.name,
        figmaThumbnail: selectedFile.thumbnail_url,
      })

      // Redirect to the new project
      router.push(`/project/${project.id}`)
    } catch (err) {
      console.error("Failed to import Figma file:", err)
      setError(err instanceof Error ? err.message : "Failed to import Figma file")
      setIsFinalizing(false)
    }
  }

  return (
    <FigmaImportContext.Provider
      value={{
        step,
        setStep,
        isConnected,
        setIsConnected,
        files,
        setFiles,
        selectedFile,
        setSelectedFile,
        isFinalizing,
        setIsFinalizing,
        error,
        setError,
        importFile,
      }}
    >
      {children}
    </FigmaImportContext.Provider>
  )
}
