# Payment Gateway Plugins

This directory contains payment gateway integrations for various payment providers. Each provider has its own subfolder with implementation files and configuration.

## Available Payment Gateways

### Digital Wallets & UPI
- **Paytm** - Indian digital wallet and payment platform
- **PhonePe** - UPI-based payment solution
- **Razorpay** - Indian payment gateway with multiple payment methods

### International Gateways
- **PayPal** - Global digital payment platform
- **Stripe** - International payment processing platform
- **Amazon Pay** - Amazon's payment service

### Banking & Traditional
- **Swift** - International wire transfer system
- **WooCommerce Payments** - WordPress e-commerce payment solution

## Structure

Each payment provider folder contains:
- `{provider}-provider.ts` - Main provider implementation
- `README.md` - Provider-specific documentation
- Configuration and helper files as needed

## Usage

Payment gateways can be configured through the plugins panel in the editor. Users need to provide their own API keys and credentials for each service.
