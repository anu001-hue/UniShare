import { makeAutoObservable } from "mobx"
import { LLMProvider, type InitialModelPayload } from "@elyrax/models"

interface AIModelConfig {
  provider: LLMProvider
  model: string
  apiKey?: string
}

interface APIKeys {
  [LLMProvider.ANTHROPIC]: string
  [LLMProvider.OPENROUTER]: string
  [LLMProvider.GOOGLE]: string
  [LLMProvider.GROQ]: string
  [LLMProvider.MISTRAL]: string
  [LLMProvider.DEEPSEEK]: string
  [LLMProvider.OPENAI]: string
  [LLMProvider.VERCEL]: string
}

class AIModelStore {
  // Current selected configuration
  currentProvider: LLMProvider = LLMProvider.ANTHROPIC
  currentModel = ""

  // API keys for all providers
  apiKeys: APIKeys = {
    [LLMProvider.ANTHROPIC]: "",
    [LLMProvider.OPENROUTER]: "",
    [LLMProvider.GOOGLE]: "",
    [LLMProvider.GROQ]: "",
    [LLMProvider.MISTRAL]: "",
    [LLMProvider.DEEPSEEK]: "",
    [LLMProvider.OPENAI]: "",
    [LLMProvider.VERCEL]: "",
  }

  // Loading and error states
  isLoading = false
  connectionStatus: Record<LLMProvider, "idle" | "testing" | "success" | "error"> = {
    [LLMProvider.ANTHROPIC]: "idle",
    [LLMProvider.OPENROUTER]: "idle",
    [LLMProvider.GOOGLE]: "idle",
    [LLMProvider.GROQ]: "idle",
    [LLMProvider.MISTRAL]: "idle",
    [LLMProvider.DEEPSEEK]: "idle",
    [LLMProvider.OPENAI]: "idle",
    [LLMProvider.VERCEL]: "idle",
  }

  constructor() {
    makeAutoObservable(this)
    this.loadFromStorage()
  }

  // Actions
  setProvider(provider: LLMProvider) {
    this.currentProvider = provider
    // Reset model when provider changes
    this.currentModel = ""
    this.saveToStorage()
  }

  setModel(model: string) {
    this.currentModel = model
    this.saveToStorage()
  }

  setApiKey(provider: LLMProvider, apiKey: string) {
    this.apiKeys[provider] = apiKey
    this.saveToStorage()
  }

  updateConnectionStatus(provider: LLMProvider, status: "idle" | "testing" | "success" | "error") {
    this.connectionStatus[provider] = status
  }

  async testConnection(provider?: LLMProvider): Promise<boolean> {
    const targetProvider = provider || this.currentProvider
    const apiKey = this.apiKeys[targetProvider]
    const model = provider ? "" : this.currentModel // Don't require model for general provider test

    if (!apiKey) {
      throw new Error("API key is required")
    }

    this.updateConnectionStatus(targetProvider, "testing")

    try {
      // Simulate API test - in production, this would make real API calls
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // For now, randomly succeed/fail for demo
      const success = Math.random() > 0.3

      if (success) {
        this.updateConnectionStatus(targetProvider, "success")
        return true
      } else {
        this.updateConnectionStatus(targetProvider, "error")
        return false
      }
    } catch (error) {
      this.updateConnectionStatus(targetProvider, "error")
      return false
    }
  }

  // Computed values
  get currentConfig(): AIModelConfig {
    return {
      provider: this.currentProvider,
      model: this.currentModel,
      apiKey: this.apiKeys[this.currentProvider],
    }
  }

  get isConfigValid(): boolean {
    return !!this.currentProvider && !!this.currentModel && !!this.apiKeys[this.currentProvider]
  }

  get currentModelPayload(): InitialModelPayload | null {
    if (!this.isConfigValid) {
      return null
    }

    return {
      provider: this.currentProvider,
      model: this.currentModel as any, // Type assertion needed due to enum constraints
    }
  }

  get currentModelConfig(): InitialModelPayload & { apiKeys: Record<string, string> } {
    return {
      provider: this.currentProvider,
      model: this.currentModel as any,
      apiKeys: this.apiKeys,
    }
  }

  // Persistence
  private saveToStorage() {
    if (typeof window === 'undefined') return;
    
    const config = {
      provider: this.currentProvider,
      model: this.currentModel,
      apiKeys: this.apiKeys,
    }

    localStorage.setItem("ai-model-config", JSON.stringify(config))
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem("ai-model-config")
      if (stored) {
        const config = JSON.parse(stored)
        if (config.provider) {
          this.currentProvider = config.provider
        }
        if (config.model) {
          this.currentModel = config.model
        }
        if (config.apiKeys) {
          this.apiKeys = { ...this.apiKeys, ...config.apiKeys }
        }
      }
    } catch (error) {
      console.warn("Failed to load AI model config from storage:", error)
    }
  }

  // Utility methods
  reset() {
    this.currentProvider = LLMProvider.ANTHROPIC
    this.currentModel = ""
    this.apiKeys = {
      [LLMProvider.ANTHROPIC]: "",
      [LLMProvider.OPENROUTER]: "",
      [LLMProvider.GOOGLE]: "",
      [LLMProvider.GROQ]: "",
      [LLMProvider.MISTRAL]: "",
      [LLMProvider.DEEPSEEK]: "",
      [LLMProvider.OPENAI]: "",
      [LLMProvider.VERCEL]: "",
    }
    this.connectionStatus = {
      [LLMProvider.ANTHROPIC]: "idle",
      [LLMProvider.OPENROUTER]: "idle",
      [LLMProvider.GOOGLE]: "idle",
      [LLMProvider.GROQ]: "idle",
      [LLMProvider.MISTRAL]: "idle",
      [LLMProvider.DEEPSEEK]: "idle",
      [LLMProvider.OPENAI]: "idle",
      [LLMProvider.VERCEL]: "idle",
    }
    localStorage.removeItem("ai-model-config")
  }

  clearApiKey(provider: LLMProvider) {
    this.apiKeys[provider] = ""
    this.connectionStatus[provider] = "idle"
    this.saveToStorage()
  }
}

export const aiModelStore = new AIModelStore()
