"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Settings, Database, CreditCard, Brain, HardDrive, BarChart3, Globe, Palette } from "lucide-react"
import { DatabasePluginPanel } from "../../../plugins/database/database-plugin-panel"
import { APIPluginPanel } from "../../../plugins/api-integration/api-plugin-panel"
import { AuthPluginPanel } from "../../../plugins/authentication/auth-plugin-panel"
import { StoragePluginPanel } from "../../../plugins/file-storage/storage-plugin-panel"
import { PaymentPluginPanel } from "../../../plugins/payment-gateway/payment-plugin-panel"
import { UIComponentsPanel } from "../../../plugins/ui-components/ui-components-panel"

const pluginCategories = [
  {
    id: "ai-ml",
    name: "AI/ML Integration",
    icon: Brain,
    description: "AI and Machine Learning providers",
    providers: [
      "Gemini",
      "OpenAI",
      "Groq",
      "Anthropic",
      "Mistral",
      "Cohere",
      "xAI (Grok)",
      "Meta (LLaMA)",
      "Hugging Face",
      "Qwen",
      "Stability AI",
      "Perplexity",
    ],
  },
  {
    id: "authentication",
    name: "Authentication",
    icon: Settings,
    description: "User authentication and authorization",
    providers: [
      "Firebase",
      "Airtable",
      "Supabase",
      "Auth0",
      "Okta",
      "Amazon Cognito",
      "Azure AD",
      "Google Identity",
      "Facebook Login",
      "Twitter Login",
      "Apple Sign-In",
      "Magic Link",
      "Keycloak",
      "LDAP",
      "Custom JWT",
    ],
  },
  {
    id: "database",
    name: "Database",
    icon: Database,
    description: "Database connections and ORM",
    providers: [
      "Supabase",
      "Appwrite",
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "MariaDB",
      "SQLite",
      "Redis",
      "Cassandra",
      "DynamoDB",
      "Firestore",
      "Elasticsearch",
      "Neon",
      "CouchDB",
      "Oracle",
      "InfluxDB",
    ],
  },
  {
    id: "payment",
    name: "Payment Gateway",
    icon: CreditCard,
    description: "Payment processing services",
    providers: ["Stripe", "Razorpay", "PayPal", "Paytm", "PhonePe", "Amazon Pay", "Swift", "WooCommerce Payments"],
  },
  {
    id: "storage",
    name: "File Storage",
    icon: HardDrive,
    description: "Cloud storage solutions",
    providers: [
      "AWS S3",
      "Google Cloud Storage",
      "Firebase Storage",
      "Supabase Storage",
      "Vercel Blob",
      "Azure Blob Storage",
      "Cloudinary",
      "DigitalOcean Spaces",
    ],
  },
  {
    id: "analytics",
    name: "Analytics",
    icon: BarChart3,
    description: "Analytics and tracking",
    providers: ["Google Analytics", "Mixpanel", "PostHog", "Amplitude"],
  },
  {
    id: "api",
    name: "API Integration",
    icon: Globe,
    description: "External API integrations",
    providers: [
      "Notion",
      "Trello",
      "Asana",
      "Jira",
      "Shopify",
      "Mailchimp",
      "Dropbox",
      "Zoom",
      "Zendesk",
      "Intercom",
      "Airtable",
      "Calendar",
      "Pipedrive",
      "Bitbucket",
      "Mailgun",
    ],
  },
  {
    id: "ui",
    name: "UI Components",
    icon: Palette,
    description: "Reusable UI components",
    providers: ["Shadcn/ui", "Chakra UI", "Ant Design", "Material UI"],
  },
]

export function PluginsTab() {
  const [selectedCategory, setSelectedCategory] = useState("ai-ml")
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})

  const handleApiKeyChange = (provider: string, value: string) => {
    setApiKeys((prev) => ({ ...prev, [provider]: value }))
  }

  const selectedCategoryData = pluginCategories.find((cat) => cat.id === selectedCategory)

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Plugins</h3>
        <p className="text-xs text-muted-foreground mt-1">Manage and configure project plugins</p>
      </div>

      <div className="flex-1 overflow-hidden">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="h-full flex flex-col">
          <TabsList className="grid grid-cols-2 gap-1 p-2 h-auto">
            {pluginCategories.map((category) => {
              const Icon = category.icon
              return (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="flex flex-col items-center gap-1 h-auto py-2 text-xs"
                >
                  <Icon className="h-4 w-4" />
                  <span className="truncate">{category.name.split(" ")[0]}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>

          <div className="flex-1 overflow-y-auto p-4">
            {pluginCategories.map((category) => {
              const Icon = category.icon
              return (
                <TabsContent key={category.id} value={category.id} className="mt-0">
                  {category.id === "database" ? (
                    <DatabasePluginPanel />
                  ) : category.id === "api" ? (
                    <APIPluginPanel />
                  ) : category.id === "authentication" ? (
                    <AuthPluginPanel />
                  ) : category.id === "storage" ? (
                    <StoragePluginPanel />
                  ) : category.id === "payment" ? (
                    <PaymentPluginPanel />
                  ) : category.id === "ui" ? (
                    <UIComponentsPanel />
                  ) : (
                    <Card>
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                          <Icon className="h-5 w-5" />
                          <CardTitle className="text-base">{category.name}</CardTitle>
                        </div>
                        <CardDescription className="text-sm">{category.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {category.providers.map((provider) => (
                          <div key={provider} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm font-medium">{provider}</Label>
                              <Badge variant="outline" className="text-xs">
                                {apiKeys[provider] ? "Configured" : "Not configured"}
                              </Badge>
                            </div>
                            <div className="flex gap-2">
                              <Input
                                type="password"
                                placeholder="Enter API key..."
                                value={apiKeys[provider] || ""}
                                onChange={(e) => handleApiKeyChange(provider, e.target.value)}
                                className="text-xs"
                              />
                              <Button size="sm" variant="outline" className="text-xs bg-transparent">
                                Test
                              </Button>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              )
            })}
          </div>
        </Tabs>
      </div>
    </div>
  )
}
