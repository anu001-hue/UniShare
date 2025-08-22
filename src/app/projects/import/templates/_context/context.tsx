"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

interface Template {
  id: string
  name: string
  description: string
  category: string
  imageUrl: string
  githubUrl: string
  tags: string[]
  difficulty: string
}

interface TemplatesContextType {
  selectedTemplate: Template | null
  setSelectedTemplate: (template: Template | null) => void
  isImporting: boolean
  importTemplate: (template: Template) => Promise<void>
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedCategory: string
  setSelectedCategory: (category: string) => void
}

const TemplatesContext = createContext<TemplatesContextType | undefined>(undefined)

export const useTemplates = () => {
  const context = useContext(TemplatesContext)
  if (!context) {
    throw new Error("useTemplates must be used within a TemplatesProvider")
  }
  return context
}

export const TemplatesProvider = ({ children }: { children: ReactNode }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const router = useRouter()

  const importTemplate = async (template: Template) => {
    setIsImporting(true)
    try {
      // Clone the template repository
      const response = await fetch("/api/templates/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          templateId: template.id,
          githubUrl: template.githubUrl,
          name: template.name,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to import template")
      }

      const { projectId } = await response.json()

      // Redirect to the new project
      router.push(`/project/${projectId}`)
    } catch (error) {
      console.error("Template import failed:", error)
      // Handle error (show toast, etc.)
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <TemplatesContext.Provider
      value={{
        selectedTemplate,
        setSelectedTemplate,
        isImporting,
        importTemplate,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
      }}
    >
      {children}
    </TemplatesContext.Provider>
  )
}
