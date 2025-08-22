export interface PaymentProvider {
  id: string
  name: string
  description: string
  category: "digital-wallet" | "international" | "banking" | "ecommerce"
  icon: string
  configFields: ConfigField[]
  isConfigured: boolean
  testConnection: () => Promise<boolean>
  processPayment: (amount: number, currency: string, options?: any) => Promise<PaymentResult>
  refundPayment: (transactionId: string, amount?: number) => Promise<RefundResult>
}

export interface ConfigField {
  key: string
  label: string
  type: "text" | "password" | "select" | "boolean"
  required: boolean
  placeholder?: string
  options?: { value: string; label: string }[]
  description?: string
}

export interface PaymentResult {
  success: boolean
  transactionId?: string
  paymentUrl?: string
  error?: string
  metadata?: any
}

export interface RefundResult {
  success: boolean
  refundId?: string
  error?: string
  metadata?: any
}

export interface PaymentConfig {
  [key: string]: string | boolean
}
