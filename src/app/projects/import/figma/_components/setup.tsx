"use client"

import { Button } from "@elyrax/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@elyrax/ui/card"
import { Icons } from "@elyrax/ui/icons"
import { useFigmaImport } from "../_context/context"
import { useState, useEffect } from "react"

export const Setup = () => {
  const { files, setFiles, selectedFile, setSelectedFile, setStep, importFile, error, setError } = useFigmaImport()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Fetch user's Figma files
    const fetchFiles = async () => {
      try {
        const response = await fetch("/api/figma/files")
        if (!response.ok) throw new Error("Failed to fetch files")

        const data = await response.json()
        setFiles(data.files || [])
      } catch (error) {
        console.error("Failed to fetch Figma files:", error)
        setError("Failed to load your Figma files. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchFiles()
  }, [setFiles, setError])

  const handleImport = () => {
    if (selectedFile) {
      setStep("finalizing")
      importFile()
    }
  }

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl bg-background/80 backdrop-blur-xl border-[0.5px] border-foreground-tertiary/50">
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <Icons.Spinner className="w-8 h-8 animate-spin mx-auto text-primary" />
            <p className="text-foreground-secondary">Loading your Figma files...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-4xl bg-background/80 backdrop-blur-xl border-[0.5px] border-foreground-tertiary/50">
      <CardHeader>
        <CardTitle className="text-title2">Select a Figma File</CardTitle>
        <CardDescription>Choose a Figma file to import into your project</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
          {files.map((file) => (
            <Card
              key={file.key}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                selectedFile?.key === file.key ? "ring-2 ring-primary bg-primary/5" : "hover:bg-background-secondary/50"
              }`}
              onClick={() => setSelectedFile(file)}
            >
              <CardContent className="p-4">
                <div className="aspect-video bg-background-secondary rounded-lg mb-3 overflow-hidden">
                  {file.thumbnail_url ? (
                    <img
                      src={file.thumbnail_url || "/placeholder.svg"}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Icons.Figma className="w-8 h-8 text-foreground-tertiary" />
                    </div>
                  )}
                </div>
                <h3 className="font-medium text-sm truncate">{file.name}</h3>
                <p className="text-xs text-foreground-tertiary mt-1">
                  Modified {new Date(file.last_modified).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {files.length === 0 && (
          <div className="text-center py-12">
            <Icons.Figma className="w-12 h-12 text-foreground-tertiary mx-auto mb-4" />
            <p className="text-foreground-secondary">No Figma files found</p>
            <p className="text-xs text-foreground-tertiary mt-2">Make sure you have files in your Figma account</p>
          </div>
        )}

        <div className="flex justify-between pt-4 border-t border-foreground-tertiary/20">
          <Button variant="outline" onClick={() => setStep("connect")}>
            Back
          </Button>
          <Button onClick={handleImport} disabled={!selectedFile}>
            Import Selected File
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
