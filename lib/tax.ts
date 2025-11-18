/**
 * Tax Calculation Utility
 * Multi-region tax calculation supporting GST (India), Sales Tax (US), and VAT (EU)
 */

import { RegionCode } from './regions'

// Tax system types
export type TaxSystem = 'GST' | 'SALES_TAX' | 'VAT'

// State-wise GST rates (India)
export interface TaxRate {
  state: string
  rate: number
  hsn?: string // HSN code for specific categories
}

// Standard GST rates in India
export const GST_RATES = {
  CLOTHING: 0.12, // 12% GST on textiles/clothing under ₹1000
  CLOTHING_PREMIUM: 0.18, // 18% GST on clothing above ₹1000
  DEFAULT: 0.18 // 18% default GST
} as const

// US State Sales Tax Rates (simplified - actual rates vary by county/city)
export const US_SALES_TAX_RATES: Record<string, number> = {
  'AL': 0.04, 'AK': 0.00, 'AZ': 0.056, 'AR': 0.065, 'CA': 0.0725,
  'CO': 0.029, 'CT': 0.0635, 'DE': 0.00, 'FL': 0.06, 'GA': 0.04,
  'HI': 0.04, 'ID': 0.06, 'IL': 0.0625, 'IN': 0.07, 'IA': 0.06,
  'KS': 0.065, 'KY': 0.06, 'LA': 0.0445, 'ME': 0.055, 'MD': 0.06,
  'MA': 0.0625, 'MI': 0.06, 'MN': 0.06875, 'MS': 0.07, 'MO': 0.04225,
  'MT': 0.00, 'NE': 0.055, 'NV': 0.0685, 'NH': 0.00, 'NJ': 0.06625,
  'NM': 0.05125, 'NY': 0.04, 'NC': 0.0475, 'ND': 0.05, 'OH': 0.0575,
  'OK': 0.045, 'OR': 0.00, 'PA': 0.06, 'RI': 0.07, 'SC': 0.06,
  'SD': 0.045, 'TN': 0.07, 'TX': 0.0625, 'UT': 0.0485, 'VT': 0.06,
  'VA': 0.053, 'WA': 0.065, 'WV': 0.06, 'WI': 0.05, 'WY': 0.04,
  'DC': 0.06
}

// EU VAT Rates by Country
export const EU_VAT_RATES: Record<string, number> = {
  'AT': 0.20, 'BE': 0.21, 'BG': 0.20, 'HR': 0.25, 'CY': 0.19,
  'CZ': 0.21, 'DK': 0.25, 'EE': 0.20, 'FI': 0.24, 'FR': 0.20,
  'DE': 0.19, 'GR': 0.24, 'HU': 0.27, 'IE': 0.23, 'IT': 0.22,
  'LV': 0.21, 'LT': 0.21, 'LU': 0.17, 'MT': 0.18, 'NL': 0.21,
  'PL': 0.23, 'PT': 0.23, 'RO': 0.19, 'SK': 0.20, 'SI': 0.22,
  'ES': 0.21, 'SE': 0.25, 'GB': 0.20, 'CH': 0.077
}

// State codes for India
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
] as const

export interface TaxCalculationInput {
  region: RegionCode
  subtotal: number
  state: string // State/Province/Country code
  productCategory?: string
  averageItemPrice?: number
}

export interface TaxBreakdown {
  // GST (India)
  cgst?: number // Central GST
  sgst?: number // State GST
  igst?: number // Integrated GST (for inter-state)
  
  // Sales Tax (US)
  salesTax?: number
  
  // VAT (EU)
  vat?: number
  
  totalTax: number
  taxRate: number
  taxSystem: TaxSystem
  displayLabel: string
}

/**
 * Calculate tax based on region and location
 */
export function calculateTax(input: TaxCalculationInput): TaxBreakdown {
  const { region, subtotal, state, averageItemPrice } = input

  switch (region) {
    case 'india':
      return calculateGST(subtotal, state, averageItemPrice)
    case 'us':
      return calculateSalesTax(subtotal, state)
    case 'eu':
      return calculateVAT(subtotal, state)
    default:
      return calculateGST(subtotal, state, averageItemPrice)
  }
}

/**
 * Calculate Indian GST
 */
function calculateGST(subtotal: number, state: string, averageItemPrice?: number): TaxBreakdown {
  // Determine applicable GST rate
  let taxRate: number = GST_RATES.DEFAULT

  // Apply lower GST for clothing items under ₹1000
  if (averageItemPrice && averageItemPrice < 1000) {
    taxRate = GST_RATES.CLOTHING
  }

  const totalTax = Math.round(subtotal * taxRate)

  // CGST + SGST = Total GST (for intra-state)
  const cgst = Math.round(totalTax / 2)
  const sgst = Math.round(totalTax / 2)

  return {
    cgst,
    sgst,
    igst: 0,
    totalTax,
    taxRate,
    taxSystem: 'GST',
    displayLabel: `GST (${(taxRate * 100).toFixed(0)}%): CGST ₹${cgst} + SGST ₹${sgst}`
  }
}

/**
 * Calculate US Sales Tax
 */
function calculateSalesTax(subtotal: number, stateCode: string): TaxBreakdown {
  const taxRate = US_SALES_TAX_RATES[stateCode.toUpperCase()] || 0.08 // Default 8%
  const salesTax = Math.round(subtotal * taxRate * 100) / 100 // Round to cents

  return {
    salesTax,
    totalTax: salesTax,
    taxRate,
    taxSystem: 'SALES_TAX',
    displayLabel: `Sales Tax (${(taxRate * 100).toFixed(2)}%): $${salesTax.toFixed(2)}`
  }
}

/**
 * Calculate EU VAT
 */
function calculateVAT(subtotal: number, countryCode: string): TaxBreakdown {
  const taxRate = EU_VAT_RATES[countryCode.toUpperCase()] || 0.20 // Default 20%
  const vat = Math.round(subtotal * taxRate * 100) / 100 // Round to cents

  return {
    vat,
    totalTax: vat,
    taxRate,
    taxSystem: 'VAT',
    displayLabel: `VAT (${(taxRate * 100).toFixed(0)}%): €${vat.toFixed(2)}`
  }
}

/**
 * Calculate tax with detailed breakdown
 */
export function calculateDetailedTax(
  region: RegionCode,
  subtotal: number,
  state: string,
  items: Array<{ price: number; quantity: number }>
): TaxBreakdown {
  // Calculate average item price
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const averageItemPrice = totalItems > 0 ? subtotal / totalItems : 0

  return calculateTax({
    region,
    subtotal,
    state,
    averageItemPrice
  })
}

/**
 * Validate Indian state
 */
export function isValidIndianState(state: string): boolean {
  return INDIAN_STATES.some(s => 
    s.toLowerCase() === state.toLowerCase()
  )
}

/**
 * Get GST rate for display
 */
export function getGSTRateDisplay(averageItemPrice?: number): string {
  if (averageItemPrice && averageItemPrice < 1000) {
    return '12%'
  }
  return '18%'
}

/**
 * Format tax breakdown for display
 */
export function formatTaxBreakdown(breakdown: TaxBreakdown): string {
  return breakdown.displayLabel
}

/**
 * Get tax rate for a region and state
 */
export function getTaxRate(region: RegionCode, state: string, averageItemPrice?: number): number {
  switch (region) {
    case 'india':
      if (averageItemPrice && averageItemPrice < 1000) {
        return GST_RATES.CLOTHING
      }
      return GST_RATES.DEFAULT
    
    case 'us':
      return US_SALES_TAX_RATES[state.toUpperCase()] || 0.08
    
    case 'eu':
      return EU_VAT_RATES[state.toUpperCase()] || 0.20
    
    default:
      return 0.18
  }
}
