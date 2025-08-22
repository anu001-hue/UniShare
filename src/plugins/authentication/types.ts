export interface AuthProvider {
  id: string
  name: string
  description: string
  category: string
  configFields: ConfigField[]
  testConnection: (config: Record<string, string>) => Promise<boolean>
}

export interface ConfigField {
  key: string
  label: string
  type: "text" | "password" | "url" | "select"
  placeholder?: string
  required?: boolean
  options?: string[]
}

export interface AuthConfig {
  [key: string]: string
}
