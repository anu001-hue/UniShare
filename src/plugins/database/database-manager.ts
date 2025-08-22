import type { DatabaseProvider } from "./types"
import { supabaseProvider } from "./supabase/supabase-provider"
import { postgresqlProvider } from "./postgresql/postgresql-provider"
import { mongodbProvider } from "./mongodb/mongodb-provider"
import { redisProvider } from "./redis/redis-provider"

// Import all other providers
const providers: DatabaseProvider[] = [
  supabaseProvider,
  postgresqlProvider,
  mongodbProvider,
  redisProvider,
  // Additional providers would be imported here
]

export class DatabaseManager {
  private static instance: DatabaseManager
  private providers: Map<string, DatabaseProvider> = new Map()
  private connections: Map<string, any> = new Map()

  private constructor() {
    providers.forEach((provider) => {
      this.providers.set(provider.id, provider)
    })
  }

  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager()
    }
    return DatabaseManager.instance
  }

  getProviders(): DatabaseProvider[] {
    return Array.from(this.providers.values())
  }

  getProvider(id: string): DatabaseProvider | undefined {
    return this.providers.get(id)
  }

  getProvidersByType(type: "sql" | "nosql" | "cloud" | "specialized"): DatabaseProvider[] {
    return Array.from(this.providers.values()).filter((p) => p.type === type)
  }

  async testConnection(providerId: string, config: any): Promise<boolean> {
    const provider = this.providers.get(providerId)
    if (!provider) return false

    try {
      return await provider.testConnection(config)
    } catch {
      return false
    }
  }

  async connect(providerId: string, config: any): Promise<any> {
    const provider = this.providers.get(providerId)
    if (!provider) throw new Error(`Provider ${providerId} not found`)

    const connection = await provider.connect(config)
    this.connections.set(providerId, connection)
    return connection
  }

  getConnection(providerId: string): any {
    return this.connections.get(providerId)
  }

  async disconnect(providerId: string): Promise<void> {
    const connection = this.connections.get(providerId)
    if (connection && connection.close) {
      await connection.close()
      this.connections.delete(providerId)
    }
  }
}

export const databaseManager = DatabaseManager.getInstance()
