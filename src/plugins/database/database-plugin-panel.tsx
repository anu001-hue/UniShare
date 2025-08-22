"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { databaseManager } from "./database-manager"
import type { DatabaseProvider, DatabaseConfig } from "./types"

export function DatabasePluginPanel() {
  const [providers] = useState(() => databaseManager.getProviders())
  const [selectedProvider, setSelectedProvider] = useState<DatabaseProvider | null>(null)
  const [configs, setConfigs] = useState<Record<string, DatabaseConfig>>({})
  const [testResults, setTestResults] = useState<Record<string, boolean | null>>({})
  const [loading, setLoading] = useState<Record<string, boolean>>({})

  const providersByType = {
    sql: providers.filter((p) => p.type === "sql"),
    nosql: providers.filter((p) => p.type === "nosql"),
    cloud: providers.filter((p) => p.type === "cloud"),
    specialized: providers.filter((p) => p.type === "specialized"),
  }

  const handleConfigChange = (providerId: string, field: string, value: any) => {
    setConfigs((prev) => ({
      ...prev,
      [providerId]: {
        ...prev[providerId],
        id: providerId,
        name: providers.find((p) => p.id === providerId)?.name || "",
        type: providers.find((p) => p.id === providerId)?.type || "sql",
        [field]: value,
      },
    }))
  }

  const testConnection = async (providerId: string) => {
    const config = configs[providerId]
    if (!config) return

    setLoading((prev) => ({ ...prev, [providerId]: true }))
    try {
      const result = await databaseManager.testConnection(providerId, config)
      setTestResults((prev) => ({ ...prev, [providerId]: result }))
    } catch (error) {
      setTestResults((prev) => ({ ...prev, [providerId]: false }))
    } finally {
      setLoading((prev) => ({ ...prev, [providerId]: false }))
    }
  }

  const renderConfigFields = (provider: DatabaseProvider) => {
    const config = configs[provider.id] || {}

    return (
      <div className="space-y-4">
        {provider.configFields.map((field) => (
          <div key={field.key} className="space-y-2">
            <Label htmlFor={`${provider.id}-${field.key}`}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            {field.type === "boolean" ? (
              <Switch
                id={`${provider.id}-${field.key}`}
                checked={config[field.key] || false}
                onCheckedChange={(checked) => handleConfigChange(provider.id, field.key, checked)}
              />
            ) : field.type === "select" ? (
              <select
                id={`${provider.id}-${field.key}`}
                className="w-full p-2 border rounded-md"
                value={config[field.key] || ""}
                onChange={(e) => handleConfigChange(provider.id, field.key, e.target.value)}
              >
                <option value="">Select...</option>
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id={`${provider.id}-${field.key}`}
                type={field.type}
                placeholder={field.placeholder}
                value={config[field.key] || ""}
                onChange={(e) => handleConfigChange(provider.id, field.key, e.target.value)}
              />
            )}
          </div>
        ))}

        <div className="flex gap-2 pt-4">
          <Button
            onClick={() => testConnection(provider.id)}
            disabled={loading[provider.id]}
            variant="outline"
            size="sm"
          >
            {loading[provider.id] ? "Testing..." : "Test Connection"}
          </Button>

          {testResults[provider.id] !== null && (
            <Badge variant={testResults[provider.id] ? "default" : "destructive"}>
              {testResults[provider.id] ? "Connected" : "Failed"}
            </Badge>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-2">Database Plugins</h2>
        <p className="text-sm text-muted-foreground">Configure and manage database connections for your project.</p>
      </div>

      <Tabs defaultValue="sql" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="sql">SQL</TabsTrigger>
          <TabsTrigger value="nosql">NoSQL</TabsTrigger>
          <TabsTrigger value="cloud">Cloud</TabsTrigger>
          <TabsTrigger value="specialized">Specialized</TabsTrigger>
        </TabsList>

        {Object.entries(providersByType).map(([type, typeProviders]) => (
          <TabsContent key={type} value={type} className="space-y-4">
            {typeProviders.map((provider) => (
              <Card key={provider.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">{provider.icon}</span>
                    {provider.name}
                    <Badge variant="outline" className="ml-auto">
                      {provider.type}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{provider.description}</CardDescription>
                </CardHeader>
                <CardContent>{renderConfigFields(provider)}</CardContent>
              </Card>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
