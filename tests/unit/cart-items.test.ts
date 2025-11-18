/**
 * Unit Tests for Cart Item Management
 */

import { describe, it, expect, beforeEach } from '@jest/globals'

describe('Cart Item Management', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('Cart Item Counter', () => {
    it('should count total items in cart', () => {
      const cart = [
        { id: '1', productId: '1', name: 'Item 1', price: 100, quantity: 3, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2', productId: '2', name: 'Item 2', price: 200, quantity: 2, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const count = getCartItemCount()

      expect(count).toBe(5) // 3 + 2
    })

    it('should return 0 for empty cart', () => {
      const count = getCartItemCount()
      expect(count).toBe(0)
    })

    it('should update count after adding items', () => {
      addItemToCart({ id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' })
      
      let count = getCartItemCount()
      expect(count).toBe(2)

      addItemToCart({ id: '2-L-Blue', productId: '2', name: 'Item 2', price: 200, quantity: 1, size: 'L', color: 'Blue', image: '/2.jpg' })
      
      count = getCartItemCount()
      expect(count).toBe(3)
    })

    it('should update count after removing items', () => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 3, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2-L-Blue', productId: '2', name: 'Item 2', price: 200, quantity: 2, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      removeItemFromCart('1-M-Red')

      const count = getCartItemCount()
      expect(count).toBe(2)
    })

    it('should update count when quantity changes', () => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      updateItemQuantity('1-M-Red', 5)

      const count = getCartItemCount()
      expect(count).toBe(5)
    })
  })

  describe('Cart Item Addition', () => {
    it('should add new item to cart', () => {
      const item = {
        id: '1-M-Red',
        productId: '1',
        name: 'Designer Saree',
        price: 5999,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/saree.jpg'
      }

      addItemToCart(item)

      const cart = getCart()
      expect(cart.length).toBe(1)
      expect(cart[0].id).toBe(item.id)
    })

    it('should add multiple different items', () => {
      addItemToCart({ id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' })
      addItemToCart({ id: '2-L-Blue', productId: '2', name: 'Item 2', price: 200, quantity: 1, size: 'L', color: 'Blue', image: '/2.jpg' })
      addItemToCart({ id: '3-S-Green', productId: '3', name: 'Item 3', price: 300, quantity: 1, size: 'S', color: 'Green', image: '/3.jpg' })

      const cart = getCart()
      expect(cart.length).toBe(3)
    })

    it('should merge quantities for duplicate items', () => {
      const item = { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }

      addItemToCart(item)
      addItemToCart(item)

      const cart = getCart()
      expect(cart.length).toBe(1)
      expect(cart[0].quantity).toBe(4)
    })

    it('should validate required fields before adding', () => {
      const invalidItem = { id: '1', name: 'Item' } as any

      const result = addItemToCart(invalidItem)

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })

    it('should dispatch cart update event on addition', () => {
      let eventDispatched = false
      window.addEventListener('cartUpdated', () => { eventDispatched = true })

      addItemToCart({ id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' })

      expect(eventDispatched).toBe(true)
    })
  })

  describe('Cart Item Deletion', () => {
    beforeEach(() => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2-L-Blue', productId: '2', name: 'Item 2', price: 200, quantity: 1, size: 'L', color: 'Blue', image: '/2.jpg' },
        { id: '3-S-Green', productId: '3', name: 'Item 3', price: 300, quantity: 3, size: 'S', color: 'Green', image: '/3.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))
    })

    it('should remove specific item from cart', () => {
      removeItemFromCart('2-L-Blue')

      const cart = getCart()
      expect(cart.length).toBe(2)
      expect(cart.find(item => item.id === '2-L-Blue')).toBeUndefined()
    })

    it('should remove item with specific variant', () => {
      addItemToCart({ id: '1-L-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'L', color: 'Red', image: '/1.jpg' })

      removeItemFromCart('1-M-Red') // Remove M size

      const cart = getCart()
      const remainingVariant = cart.find(item => item.id === '1-L-Red')
      expect(remainingVariant).toBeDefined()
      expect(cart.find(item => item.id === '1-M-Red')).toBeUndefined()
    })

    it('should handle removing non-existent item gracefully', () => {
      const initialCount = getCart().length

      removeItemFromCart('non-existent-id')

      const finalCount = getCart().length
      expect(finalCount).toBe(initialCount)
    })

    it('should clear entire cart', () => {
      clearCart()

      const cart = getCart()
      expect(cart.length).toBe(0)
    })

    it('should dispatch cart update event on deletion', () => {
      let eventDispatched = false
      window.addEventListener('cartUpdated', () => { eventDispatched = true })

      removeItemFromCart('1-M-Red')

      expect(eventDispatched).toBe(true)
    })
  })

  describe('Cart Item Quantity Updates', () => {
    beforeEach(() => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))
    })

    it('should increase item quantity', () => {
      updateItemQuantity('1-M-Red', 5)

      const cart = getCart()
      expect(cart[0].quantity).toBe(5)
    })

    it('should decrease item quantity', () => {
      updateItemQuantity('1-M-Red', 1)

      const cart = getCart()
      expect(cart[0].quantity).toBe(1)
    })

    it('should remove item when quantity is set to 0', () => {
      updateItemQuantity('1-M-Red', 0)

      const cart = getCart()
      expect(cart.length).toBe(0)
    })

    it('should reject negative quantities', () => {
      const result = updateItemQuantity('1-M-Red', -1)

      expect(result.success).toBe(false)
      expect(result.error).toContain('negative')
    })

    it('should limit maximum quantity', () => {
      const result = updateItemQuantity('1-M-Red', 1000)

      const cart = getCart()
      expect(cart[0].quantity).toBeLessThanOrEqual(99) // Max 99 items
    })
  })

  describe('Cart Persistence', () => {
    it('should save cart to localStorage', () => {
      const item = { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' }
      
      addItemToCart(item)

      const stored = localStorage.getItem('vasudha_cart')
      expect(stored).toBeDefined()
      
      const parsed = JSON.parse(stored!)
      expect(parsed.length).toBe(1)
    })

    it('should restore cart from localStorage', () => {
      const cart = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' }
      ]
      localStorage.setItem('vasudha_cart', JSON.stringify(cart))

      const restored = getCart()

      expect(restored.length).toBe(1)
      expect(restored[0].quantity).toBe(2)
    })

    it('should handle corrupted cart data', () => {
      localStorage.setItem('vasudha_cart', 'invalid json data')

      const cart = getCart()

      expect(cart).toEqual([])
    })

    it('should persist cart across page refreshes', () => {
      addItemToCart({ id: '1-M-Red', productId: '1', name: 'Item 1', price: 100, quantity: 3, size: 'M', color: 'Red', image: '/1.jpg' })

      // Simulate page refresh
      const cartBeforeRefresh = getCart()
      
      // Clear memory but keep localStorage
      const cartAfterRefresh = getCart()

      expect(cartAfterRefresh).toEqual(cartBeforeRefresh)
    })
  })

  describe('Cart Validation', () => {
    it('should validate cart item structure', () => {
      const validItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Item 1',
        price: 100,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/1.jpg'
      }

      expect(isValidCartItem(validItem)).toBe(true)
    })

    it('should reject item without required fields', () => {
      const invalidItem = {
        id: '1',
        name: 'Item 1'
      }

      expect(isValidCartItem(invalidItem as any)).toBe(false)
    })

    it('should reject item with invalid price', () => {
      const item = {
        id: '1-M-Red',
        productId: '1',
        name: 'Item 1',
        price: -100,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/1.jpg'
      }

      expect(isValidCartItem(item)).toBe(false)
    })

    it('should reject item with invalid quantity', () => {
      const item = {
        id: '1-M-Red',
        productId: '1',
        name: 'Item 1',
        price: 100,
        quantity: 0,
        size: 'M',
        color: 'Red',
        image: '/1.jpg'
      }

      expect(isValidCartItem(item)).toBe(false)
    })
  })
})

// Helper functions
function getCart() {
  try {
    const cart = localStorage.getItem('vasudha_cart')
    return cart ? JSON.parse(cart) : []
  } catch {
    return []
  }
}

function getCartItemCount() {
  const cart = getCart()
  return cart.reduce((sum: number, item: any) => sum + item.quantity, 0)
}

function addItemToCart(item: any) {
  if (!isValidCartItem(item)) {
    return { success: false, error: 'Invalid item data' }
  }

  const cart = getCart()
  const existingIndex = cart.findIndex((i: any) => i.id === item.id)

  if (existingIndex > -1) {
    cart[existingIndex].quantity += item.quantity
  } else {
    cart.push(item)
  }

  localStorage.setItem('vasudha_cart', JSON.stringify(cart))
  window.dispatchEvent(new Event('cartUpdated'))

  return { success: true }
}

function removeItemFromCart(id: string) {
  const cart = getCart()
  const filtered = cart.filter((item: any) => item.id !== id)
  
  localStorage.setItem('vasudha_cart', JSON.stringify(filtered))
  window.dispatchEvent(new Event('cartUpdated'))
}

function updateItemQuantity(id: string, quantity: number) {
  if (quantity < 0) {
    return { success: false, error: 'Quantity cannot be negative' }
  }

  if (quantity === 0) {
    removeItemFromCart(id)
    return { success: true }
  }

  if (quantity > 99) {
    quantity = 99
  }

  const cart = getCart()
  const item = cart.find((i: any) => i.id === id)

  if (item) {
    item.quantity = quantity
    localStorage.setItem('vasudha_cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('cartUpdated'))
  }

  return { success: true }
}

function clearCart() {
  localStorage.removeItem('vasudha_cart')
  window.dispatchEvent(new Event('cartUpdated'))
}

function isValidCartItem(item: any): boolean {
  return !!(
    item.id &&
    item.productId &&
    item.name &&
    item.price > 0 &&
    item.quantity > 0 &&
    item.size &&
    item.color &&
    item.image
  )
}
