"use client"

import { Button } from "@elyrax/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@elyrax/ui/card"
import { Icons } from "@elyrax/ui/icons"
import { Progress } from "@elyrax/ui/progress"
import { useFigmaImport } from "../_context/context"
import { useEffect, useState } from "react"

export const Finalizing = () => {
  const { selectedFile, isFinalizing, error } = useFigmaImport()
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState("Preparing...")

  const steps = [
    "Figma file downloaded successfully",
    "Design assets extracted",
    "Code generation completed",
    "Project ready for editing",
  ]

  useEffect(() => {
    if (!isFinalizing) return

    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = Math.min(prev + Math.random() * 15, 100)

        if (newProgress < 25) {
          setCurrentStep("Downloading Figma file...")
        } else if (newProgress < 50) {
          setCurrentStep("Extracting design assets...")
        } else if (newProgress < 75) {
          setCurrentStep("Generating code...")
        } else if (newProgress < 100) {
          setCurrentStep("Finalizing project...")
        } else {
          setCurrentStep("Complete!")
        }

        return newProgress
      })
    }, 500)

    return () => clearInterval(interval)
  }, [isFinalizing])

  if (error) {
    return (
      <Card className="w-full max-w-md bg-background/80 backdrop-blur-xl border-[0.5px] border-foreground-tertiary/50">
        <CardHeader className="text-center">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <Icons.AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
          <CardTitle className="text-title2">Import Failed</CardTitle>
          <CardDescription className="text-destructive">{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full bg-transparent" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md bg-background/80 backdrop-blur-xl border-[0.5px] border-foreground-tertiary/50">
      <CardHeader className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <Icons.Download className="w-8 h-8 text-primary" />
        </div>
        <div>
          <CardTitle className="text-title2">Importing Figma File</CardTitle>
          <CardDescription>Converting {selectedFile?.name}...</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-foreground-secondary">
            <Icons.Figma className="w-4 h-4" />
            <span>{selectedFile?.name}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-foreground-secondary">{currentStep}</span>
              <span className="text-foreground-secondary">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="space-y-2">
            {steps.map((step, index) => (
              <div key={step} className="flex items-center gap-2 text-sm">
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    progress > (index + 1) * 25 ? "bg-primary border-primary" : "border-foreground-tertiary"
                  }`}
                >
                  {progress > (index + 1) * 25 && <Icons.Check className="w-2 h-2 text-primary-foreground" />}
                </div>
                <span className={progress > (index + 1) * 25 ? "text-foreground" : "text-foreground-tertiary"}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between">
          <Button variant="outline" disabled>
            Cancel
          </Button>
          <Button disabled>
            <Icons.Spinner className="w-4 h-4 mr-2 animate-spin" />
            Importing...
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
