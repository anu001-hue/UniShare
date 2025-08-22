import type { PaymentProvider } from "./types"
import { StripeProvider } from "./stripe/stripe-provider"
import { RazorpayProvider } from "./razorpay/razorpay-provider"
import { PayPalProvider } from "./paypal/paypal-provider"
import { PaytmProvider } from "./paytm/paytm-provider"
import { PhonePeProvider } from "./phonepe/phonepe-provider"
import { AmazonPayProvider } from "./amazon-pay/amazon-pay-provider"
import { SwiftProvider } from "./swift/swift-provider"
import { WooCommerceProvider } from "./woocommerce/woocommerce-provider"

export class PaymentManager {
  private providers: Map<string, PaymentProvider> = new Map()

  constructor() {
    this.initializeProviders()
  }

  private initializeProviders() {
    const providerInstances = [
      new StripeProvider(),
      new RazorpayProvider(),
      new PayPalProvider(),
      new PaytmProvider(),
      new PhonePeProvider(),
      new AmazonPayProvider(),
      new SwiftProvider(),
      new WooCommerceProvider(),
    ]

    providerInstances.forEach((provider) => {
      this.providers.set(provider.id, provider)
    })
  }

  getProvider(id: string): PaymentProvider | undefined {
    return this.providers.get(id)
  }

  getAllProviders(): PaymentProvider[] {
    return Array.from(this.providers.values())
  }

  getProvidersByCategory(category: string): PaymentProvider[] {
    return this.getAllProviders().filter((provider) => provider.category === category)
  }

  getConfiguredProviders(): PaymentProvider[] {
    return this.getAllProviders().filter((provider) => provider.isConfigured)
  }

  async configureProvider(id: string, config: { [key: string]: any }): Promise<boolean> {
    const provider = this.getProvider(id)
    if (!provider) return false

    provider.updateConfig(config)
    return await provider.testConnection()
  }

  async processPayment(providerId: string, amount: number, currency: string, options?: any) {
    const provider = this.getProvider(providerId)
    if (!provider || !provider.isConfigured) {
      throw new Error(`Provider ${providerId} not found or not configured`)
    }

    return await provider.processPayment(amount, currency, options)
  }

  async refundPayment(providerId: string, transactionId: string, amount?: number) {
    const provider = this.getProvider(providerId)
    if (!provider || !provider.isConfigured) {
      throw new Error(`Provider ${providerId} not found or not configured`)
    }

    return await provider.refundPayment(transactionId, amount)
  }
}

export const paymentManager = new PaymentManager()
