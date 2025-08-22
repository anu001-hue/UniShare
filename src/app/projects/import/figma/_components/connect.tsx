"use client"

import { Button } from "@elyrax/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@elyrax/ui/card"
import { Icons } from "@elyrax/ui/icons"
import { useFigmaImport } from "../_context/context"
import { useState } from "react"

export const Connect = () => {
  const { setStep, setIsConnected, setError } = useFigmaImport()
  const [isConnecting, setIsConnecting] = useState(false)

  const handleConnect = async () => {
    setIsConnecting(true)
    setError(null)

    try {
      // Redirect to Figma OAuth
      const clientId = process.env.NEXT_PUBLIC_FIGMA_CLIENT_ID
      const redirectUri = `${window.location.origin}/api/auth/figma`
      const scope = "file_read"

      const authUrl = `https://www.figma.com/oauth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`

      // Open OAuth in popup or redirect
      window.location.href = authUrl
    } catch (error) {
      console.error("Failed to connect to Figma:", error)
      setError("Failed to connect to Figma. Please try again.")
      setIsConnecting(false)
    }
  }

  return (
    <Card className="w-full max-w-md bg-background/80 backdrop-blur-xl border-[0.5px] border-foreground-tertiary/50">
      <CardHeader className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <img src="/assets/figma-icon.svg" alt="Figma" className="w-8 h-8" />
        </div>
        <div>
          <CardTitle className="text-title2">Connect to Figma</CardTitle>
          <CardDescription className="text-foreground-secondary mt-2">
            Connect your Figma account to import your designs and convert them to code
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleConnect} disabled={isConnecting} className="w-full" size="lg">
          {isConnecting ? (
            <>
              <Icons.Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <img src="/assets/figma-icon.svg" alt="Figma" className="w-4 h-4 mr-2" />
              Connect to Figma
            </>
          )}
        </Button>
        <p className="text-xs text-foreground-tertiary text-center">
          By connecting, you agree to Figma's terms of service and privacy policy
        </p>
      </CardContent>
    </Card>
  )
}
