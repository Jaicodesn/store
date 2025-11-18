/**
 * Checkout Calculation Utility (Multi-Region)
 * Handles final order calculations including location-based tax and distance-based shipping
 */

import { calculateTax, type TaxBreakdown } from './tax'
import { calculateShipping, type ShippingCalculation } from './shipping'
import { RegionCode, formatPrice } from './regions'
import type { CartItem } from './cart'

export interface CheckoutTotals {
  subtotal: number
  shipping: number
  tax: number
  total: number
  itemCount: number
  taxBreakdown: TaxBreakdown
  shippingDetails?: ShippingCalculation
  region: RegionCode
  formattedSubtotal: string
  formattedShipping: string
  formattedTax: string
  formattedTotal: string
}

export interface CheckoutAddress {
  state: string
  city: string
  zipCode: string
  country: string
}

/**
 * Calculate final checkout totals including location-based tax and distance-based shipping
 */
export async function calculateCheckoutTotals(
  region: RegionCode,
  cart: CartItem[],
  address: CheckoutAddress,
  shippingMethod: 'standard' | 'express' = 'standard'
): Promise<CheckoutTotals> {
  // Calculate subtotal
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  
  // Calculate distance-based shipping
  const shippingDetails = await calculateShipping(
    region,
    {
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country
    },
    subtotal,
    shippingMethod
  )
  
  const shipping = shippingDetails.cost
  
  // Calculate average item price for tax rate determination
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const averageItemPrice = totalItems > 0 ? subtotal / totalItems : 0
  
  // Calculate tax based on location
  const taxBreakdown = calculateTax({
    region,
    subtotal,
    state: address.state,
    averageItemPrice
  })
  
  // Calculate total
  const total = subtotal + shipping + taxBreakdown.totalTax
  
  // Item count
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  
  return {
    subtotal,
    shipping,
    tax: taxBreakdown.totalTax,
    total,
    itemCount,
    taxBreakdown,
    shippingDetails,
    region,
    formattedSubtotal: formatPrice(subtotal, region),
    formattedShipping: formatPrice(shipping, region),
    formattedTax: formatPrice(taxBreakdown.totalTax, region),
    formattedTotal: formatPrice(total, region),
  }
}

/**
 * Validate checkout address for tax calculation
 */
export function validateCheckoutAddress(address: Partial<CheckoutAddress>): address is CheckoutAddress {
  return !!(
    address.state &&
    address.city &&
    address.zipCode &&
    address.country
  )
}

/**
 * Format checkout summary for display
 */
export function formatCheckoutSummary(totals: CheckoutTotals): string {
  return `
    Subtotal: ₹${totals.subtotal}
    Shipping: ₹${totals.shipping}
    Tax (GST ${(totals.taxBreakdown.taxRate * 100).toFixed(0)}%): ₹${totals.tax}
    Total: ₹${totals.total}
  `.trim()
}

/**
 * Get estimated subtotal before address (no shipping or tax calculated yet)
 */
export function getEstimatedTotal(cart: CartItem[]): number {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  return subtotal
}
