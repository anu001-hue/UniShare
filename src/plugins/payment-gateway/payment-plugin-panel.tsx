"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { paymentManager } from "./payment-manager"
import type { PaymentProvider } from "./types"

export function PaymentPluginPanel() {
  const [providers, setProviders] = useState<PaymentProvider[]>([])
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider | null>(null)
  const [config, setConfig] = useState<{ [key: string]: any }>({})
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => {
    setProviders(paymentManager.getAllProviders())
  }, [])

  const categories = [
    { id: "digital-wallet", name: "Digital Wallets & UPI", icon: "📱" },
    { id: "international", name: "International Gateways", icon: "🌍" },
    { id: "banking", name: "Banking & Traditional", icon: "🏦" },
    { id: "ecommerce", name: "E-commerce Solutions", icon: "🛒" },
  ]

  const handleConfigChange = (key: string, value: string | boolean) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
  }

  const handleTestConnection = async () => {
    if (!selectedProvider) return

    setTesting(true)
    setTestResult(null)

    try {
      selectedProvider.updateConfig(config)
      const success = await selectedProvider.testConnection()

      setTestResult({
        success,
        message: success ? "Connection successful!" : "Connection failed. Please check your credentials.",
      })

      if (success) {
        setProviders((prev) => prev.map((p) => (p.id === selectedProvider.id ? { ...p, isConfigured: true } : p)))
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: error instanceof Error ? error.message : "Connection test failed",
      })
    } finally {
      setTesting(false)
    }
  }

  const handleSaveConfig = async () => {
    if (!selectedProvider) return

    try {
      const success = await paymentManager.configureProvider(selectedProvider.id, config)
      if (success) {
        setTestResult({
          success: true,
          message: "Configuration saved successfully!",
        })
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: "Failed to save configuration",
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Payment Gateways</h3>
        <Badge variant="secondary">
          {providers.filter((p) => p.isConfigured).length} / {providers.length} configured
        </Badge>
      </div>

      <Tabs defaultValue="digital-wallet" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <TabsTrigger key={category.id} value={category.id} className="text-xs">
              <span className="mr-1">{category.icon}</span>
              <span className="hidden sm:inline">{category.name.split(" ")[0]}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-4">
            <div className="grid gap-3">
              {providers
                .filter((provider) => provider.category === category.id)
                .map((provider) => (
                  <Card
                    key={provider.id}
                    className={`cursor-pointer transition-colors hover:bg-accent ${
                      selectedProvider?.id === provider.id ? "ring-2 ring-primary" : ""
                    }`}
                    onClick={() => {
                      setSelectedProvider(provider)
                      setConfig({})
                      setTestResult(null)
                    }}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{provider.icon}</span>
                          <CardTitle className="text-sm">{provider.name}</CardTitle>
                        </div>
                        {provider.isConfigured && (
                          <Badge variant="default" className="text-xs">
                            ✓ Configured
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <CardDescription className="text-xs">{provider.description}</CardDescription>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {selectedProvider && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>{selectedProvider.icon}</span>
              <span>Configure {selectedProvider.name}</span>
            </CardTitle>
            <CardDescription>{selectedProvider.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedProvider.configFields.map((field) => (
              <div key={field.key} className="space-y-2">
                <Label htmlFor={field.key} className="text-sm font-medium">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </Label>
                <Input
                  id={field.key}
                  type={field.type === "password" ? "password" : "text"}
                  placeholder={field.placeholder}
                  value={config[field.key] || ""}
                  onChange={(e) => handleConfigChange(field.key, e.target.value)}
                  className="text-sm"
                />
                {field.description && <p className="text-xs text-muted-foreground">{field.description}</p>}
              </div>
            ))}

            <div className="flex space-x-2 pt-4">
              <Button onClick={handleTestConnection} disabled={testing} variant="outline" size="sm">
                {testing ? "Testing..." : "Test Connection"}
              </Button>
              <Button onClick={handleSaveConfig} size="sm">
                Save Configuration
              </Button>
            </div>

            {testResult && (
              <Alert className={testResult.success ? "border-green-500" : "border-red-500"}>
                <AlertDescription className="text-sm">{testResult.message}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
