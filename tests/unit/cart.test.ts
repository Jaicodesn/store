/**
 * Unit Tests for Cart Utility Functions
 */

import {
  getCart,
  addToCart,
  removeFromCart,
  updateQuantity,
  calculateCartTotals,
  clearCart,
  getCartCount,
  isInCart,
  getFreeShippingRemaining,
  CartItem
} from '@/lib/cart'

// Mock localStorage
const localStorageMock = (() => {
  let store: { [key: string]: string } = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    }
  }
})()

global.localStorage = localStorageMock as any
global.window = { dispatchEvent: () => true } as any

describe('Cart Utility Functions', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('getCart', () => {
    it('should return empty array when cart is empty', () => {
      const cart = getCart()
      expect(cart).toEqual([])
      expect(Array.isArray(cart)).toBe(true)
    })

    it('should return cart items when cart exists', () => {
      const mockCart: CartItem[] = [
        {
          id: '1-M-Red',
          productId: '1',
          name: 'Silk Saree',
          price: 5999,
          quantity: 2,
          size: 'M',
          color: 'Red',
          image: '/test.jpg'
        }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(mockCart))

      const cart = getCart()
      expect(cart).toEqual(mockCart)
      expect(cart.length).toBe(1)
    })

    it('should handle corrupted cart data gracefully', () => {
      localStorage.setItem('vasudha_cart', 'invalid json')

      const cart = getCart()
      expect(cart).toEqual([])
    })
  })

  describe('addToCart', () => {
    it('should add new item to empty cart', () => {
      const item: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Silk Saree',
        price: 5999,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }

      const result = addToCart(item)

      expect(result.success).toBe(true)
      expect(result.updated).toBe(false)
      expect(result.cart.length).toBe(1)
      expect(result.cart[0]).toEqual(item)
    })

    it('should update quantity for existing item', () => {
      const existingItem: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Silk Saree',
        price: 5999,
        quantity: 2,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }
      localStorage.setItem('vasudha_cart', JSON.stringify([existingItem]))

      const newItem: CartItem = { ...existingItem, quantity: 3 }
      const result = addToCart(newItem)

      expect(result.success).toBe(true)
      expect(result.updated).toBe(true)
      expect(result.cart.length).toBe(1)
      expect(result.cart[0].quantity).toBe(5)
    })

    it('should add different variant as new item', () => {
      const item1: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Silk Saree',
        price: 5999,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }
      localStorage.setItem('vasudha_cart', JSON.stringify([item1]))

      const item2: CartItem = {
        id: '1-L-Blue',
        productId: '1',
        name: 'Silk Saree',
        price: 5999,
        quantity: 1,
        size: 'L',
        color: 'Blue',
        image: '/test.jpg'
      }

      const result = addToCart(item2)

      expect(result.success).toBe(true)
      expect(result.updated).toBe(false)
      expect(result.cart.length).toBe(2)
    })

    it('should validate required fields', () => {
      const invalidItem = {
        id: '1-M-Red',
        name: 'Test',
        quantity: 1
      } as any

      const result = addToCart(invalidItem)

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })
  })

  describe('removeFromCart', () => {
    it('should remove item by id', () => {
      const cart: CartItem[] = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2-L-Blue', productId: '2', name: 'Item 2', price: 200, quantity: 1, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const result = removeFromCart('1-M-Red')

      expect(result.success).toBe(true)
      expect(result.cart.length).toBe(1)
      expect(result.cart[0].id).toBe('2-L-Blue')
    })
  })

  describe('calculateCartTotals', () => {
    it('should calculate correct totals with free shipping', () => {
      const cart: CartItem[] = [
        { id: '1', productId: '1', name: 'Item 1', price: 1000, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2', productId: '2', name: 'Item 2', price: 500, quantity: 1, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]

      const totals = calculateCartTotals(cart)

      expect(totals.subtotal).toBe(2500)
      expect(totals.tax).toBe(450)
      expect(totals.shipping).toBe(0)
      expect(totals.total).toBe(2950)
      expect(totals.itemCount).toBe(3)
    })

    it('should add shipping for orders under ₹500', () => {
      const cart: CartItem[] = [
        { id: '1', productId: '1', name: 'Item 1', price: 400, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' }
      ]

      const totals = calculateCartTotals(cart)

      expect(totals.subtotal).toBe(400)
      expect(totals.tax).toBe(72)
      expect(totals.shipping).toBe(50)
      expect(totals.total).toBe(522)
    })

    it('should handle empty cart', () => {
      const totals = calculateCartTotals([])

      expect(totals.subtotal).toBe(0)
      expect(totals.tax).toBe(0)
      expect(totals.shipping).toBe(0)
      expect(totals.total).toBe(0)
      expect(totals.itemCount).toBe(0)
    })
  })

  describe('getCartCount', () => {
    it('should return total quantity of all items', () => {
      const cart: CartItem[] = [
        { id: '1', productId: '1', name: 'Item 1', price: 100, quantity: 3, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2', productId: '2', name: 'Item 2', price: 200, quantity: 2, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const count = getCartCount()

      expect(count).toBe(5)
    })

    it('should return 0 for empty cart', () => {
      const count = getCartCount()
      expect(count).toBe(0)
    })
  })

  describe('getFreeShippingRemaining', () => {
    it('should return amount needed for free shipping', () => {
      const cart: CartItem[] = [
        { id: '1', productId: '1', name: 'Item 1', price: 300, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const remaining = getFreeShippingRemaining()

      expect(remaining).toBe(200)
    })

    it('should return 0 when free shipping threshold met', () => {
      const cart: CartItem[] = [
        { id: '1', productId: '1', name: 'Item 1', price: 600, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const remaining = getFreeShippingRemaining()

      expect(remaining).toBe(0)
    })
  })
})
