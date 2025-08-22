"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, CheckCircle, XCircle } from "lucide-react"
import { apiProviders, getProvidersByCategory } from "./api-manager"
import type { APIConfig } from "./types"

export function APIPluginPanel() {
  const [configs, setConfigs] = useState<Record<string, APIConfig>>({})
  const [testing, setTesting] = useState<Record<string, boolean>>({})
  const [testResults, setTestResults] = useState<Record<string, boolean | null>>({})

  const categories = getProvidersByCategory()
  const [selectedCategory, setSelectedCategory] = useState(Object.keys(categories)[0] || "Productivity")

  const handleConfigChange = (providerId: string, field: string, value: string) => {
    setConfigs((prev) => ({
      ...prev,
      [providerId]: {
        ...prev[providerId],
        [field]: value,
      },
    }))
    // Clear test result when config changes
    setTestResults((prev) => ({ ...prev, [providerId]: null }))
  }

  const testConnection = async (providerId: string) => {
    const provider = apiProviders.find((p) => p.id === providerId)
    if (!provider) return

    setTesting((prev) => ({ ...prev, [providerId]: true }))

    try {
      const config = configs[providerId] || {}
      const result = await provider.testConnection(config)
      setTestResults((prev) => ({ ...prev, [providerId]: result }))
    } catch (error) {
      setTestResults((prev) => ({ ...prev, [providerId]: false }))
    } finally {
      setTesting((prev) => ({ ...prev, [providerId]: false }))
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">API Integrations</h3>
        <p className="text-sm text-muted-foreground">Configure external API connections</p>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-3">
          {Object.keys(categories).map((category) => (
            <TabsTrigger key={category} value={category} className="text-xs">
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.entries(categories).map(([category, providers]) => (
          <TabsContent key={category} value={category} className="space-y-4">
            {providers.map((provider) => {
              const config = configs[provider.id] || {}
              const isConfigured = provider.configFields.every((field) => (field.required ? config[field.key] : true))
              const testResult = testResults[provider.id]
              const isLoading = testing[provider.id]

              return (
                <Card key={provider.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-base">{provider.name}</CardTitle>
                        <CardDescription className="text-sm">{provider.description}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {testResult === true && <CheckCircle className="h-4 w-4 text-green-500" />}
                        {testResult === false && <XCircle className="h-4 w-4 text-red-500" />}
                        <Badge variant={isConfigured ? "default" : "outline"} className="text-xs">
                          {isConfigured ? "Configured" : "Not configured"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {provider.configFields.map((field) => (
                      <div key={field.key} className="space-y-2">
                        <Label className="text-sm font-medium">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-1">*</span>}
                        </Label>
                        {field.type === "select" ? (
                          <Select
                            value={config[field.key] || ""}
                            onValueChange={(value) => handleConfigChange(provider.id, field.key, value)}
                          >
                            <SelectTrigger className="text-xs">
                              <SelectValue placeholder={field.placeholder} />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options?.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input
                            type={field.type}
                            placeholder={field.placeholder}
                            value={config[field.key] || ""}
                            onChange={(e) => handleConfigChange(provider.id, field.key, e.target.value)}
                            className="text-xs"
                          />
                        )}
                      </div>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testConnection(provider.id)}
                      disabled={!isConfigured || isLoading}
                      className="text-xs"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        "Test Connection"
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
