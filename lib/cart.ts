/**
 * Cart Management Utility Functions (Multi-Region)
 * Centralized cart logic for localStorage operations
 */

import { RegionCode, getRegion, formatPrice } from './regions'

export interface CartItem {
  id: string
  productId: string
  name: string
  price: number
  comparePrice?: number
  quantity: number
  size: string
  color: string
  image: string
}

export interface CartTotals {
  subtotal: number
  shipping: number
  itemCount: number
  region: RegionCode
  formattedSubtotal: string
  formattedShipping: string
  freeShippingThreshold: number
  amountForFreeShipping: number
  // Tax will be calculated after address is provided
}

const CART_KEY = 'vasudha_cart'

/**
 * Get cart from localStorage
 */
export function getCart(): CartItem[] {
  try {
    if (typeof window === 'undefined') return []
    const cart = localStorage.getItem(CART_KEY)
    return cart ? JSON.parse(cart) : []
  } catch (error) {
    console.error('Error reading cart:', error)
    return []
  }
}

/**
 * Save cart to localStorage
 */
export function saveCart(cart: CartItem[]): void {
  try {
    if (typeof window === 'undefined') return
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
    window.dispatchEvent(new Event('cartUpdated'))
  } catch (error) {
    console.error('Error saving cart:', error)
  }
}

/**
 * Add item to cart or update quantity if exists
 */
export function addToCart(item: CartItem): { success: boolean; updated: boolean; cart: CartItem[]; error?: string } {
  try {
    // Validate required fields
    if (!item.productId || !item.name || !item.price || item.quantity < 1) {
      return { 
        success: false, 
        updated: false, 
        cart: [], 
        error: 'Missing required fields or invalid quantity' 
      }
    }

    const cart = getCart()
    const existingIndex = cart.findIndex(i => i.id === item.id)

    if (existingIndex > -1) {
      // Update quantity for existing item
      cart[existingIndex].quantity += item.quantity
      saveCart(cart)
      return { success: true, updated: true, cart }
    } else {
      // Add new item
      cart.push(item)
      saveCart(cart)
      return { success: true, updated: false, cart }
    }
  } catch (error) {
    return { 
      success: false, 
      updated: false, 
      cart: [], 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

/**
 * Remove item from cart by ID
 */
export function removeFromCart(id: string): { success: boolean; cart: CartItem[]; error?: string } {
  try {
    const cart = getCart()
    const filtered = cart.filter(item => item.id !== id)
    saveCart(filtered)
    return { success: true, cart: filtered }
  } catch (error) {
    return { 
      success: false, 
      cart: [], 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

/**
 * Update item quantity
 */
export function updateQuantity(id: string, quantity: number): { success: boolean; cart: CartItem[]; error?: string } {
  try {
    if (quantity < 0) {
      return { success: false, cart: [], error: 'Quantity cannot be negative' }
    }

    if (quantity === 0) {
      return removeFromCart(id)
    }

    const cart = getCart()
    const item = cart.find(i => i.id === id)
    
    if (item) {
      item.quantity = quantity
      saveCart(cart)
    }

    return { success: true, cart }
  } catch (error) {
    return { 
      success: false, 
      cart: [], 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

/**
 * Calculate cart totals (subtotal + shipping estimate only)
 * Tax will be calculated after address is provided
 */
export function calculateCartTotals(cart: CartItem[], region: RegionCode = 'india'): CartTotals {
  const regionConfig = getRegion(region)
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  
  // Estimate shipping (actual cost calculated with address)
  const freeShippingThreshold = regionConfig.freeShippingThreshold
  const estimatedShipping = subtotal === 0 ? 0 : (subtotal >= freeShippingThreshold ? 0 : 50)
  
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  
  const amountForFreeShipping = subtotal >= freeShippingThreshold ? 0 : freeShippingThreshold - subtotal

  return {
    subtotal,
    shipping: estimatedShipping,
    itemCount,
    region,
    formattedSubtotal: formatPrice(subtotal, region),
    formattedShipping: estimatedShipping === 0 ? 'FREE' : formatPrice(estimatedShipping, region),
    freeShippingThreshold,
    amountForFreeShipping
  }
}

/**
 * Clear entire cart
 */
export function clearCart(): void {
  try {
    if (typeof window === 'undefined') return
    localStorage.removeItem(CART_KEY)
    window.dispatchEvent(new Event('cartUpdated'))
  } catch (error) {
    console.error('Error clearing cart:', error)
  }
}

/**
 * Get total item count in cart
 */
export function getCartCount(): number {
  const cart = getCart()
  return cart.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Check if product variant exists in cart
 */
export function isInCart(productId: string, size: string, color: string): boolean {
  const cart = getCart()
  const id = `${productId}-${size}-${color}`
  return cart.some(item => item.id === id)
}

/**
 * Get amount needed for free shipping
 */
export function getFreeShippingRemaining(region: RegionCode = 'india'): number {
  const regionConfig = getRegion(region)
  const cart = getCart()
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  
  if (subtotal >= regionConfig.freeShippingThreshold) {
    return 0
  }
  
  return regionConfig.freeShippingThreshold - subtotal
}
