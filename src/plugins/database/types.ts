export interface DatabaseConfig {
  id: string
  name: string
  type: "sql" | "nosql" | "cloud" | "specialized"
  connectionString?: string
  apiKey?: string
  host?: string
  port?: number
  database?: string
  username?: string
  password?: string
  ssl?: boolean
  additionalConfig?: Record<string, any>
}

export interface DatabaseProvider {
  id: string
  name: string
  type: "sql" | "nosql" | "cloud" | "specialized"
  icon: string
  description: string
  configFields: ConfigField[]
  connect: (config: DatabaseConfig) => Promise<DatabaseConnection>
  testConnection: (config: DatabaseConfig) => Promise<boolean>
}

export interface ConfigField {
  key: string
  label: string
  type: "text" | "password" | "number" | "boolean" | "select"
  required: boolean
  placeholder?: string
  options?: { value: string; label: string }[]
}

export interface DatabaseConnection {
  query: (sql: string, params?: any[]) => Promise<any>
  execute: (sql: string, params?: any[]) => Promise<any>
  close: () => Promise<void>
  isConnected: () => boolean
}

export interface QueryResult {
  rows: any[]
  rowCount: number
  fields?: any[]
  error?: string
}
