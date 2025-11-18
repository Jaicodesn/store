/**
 * Integration Tests for Cart Functionality
 */

import { getCart, addToCart, clearCart, CartItem } from '@/lib/cart'

describe('Cart Integration Tests', () => {
  beforeEach(() => {
    clearCart()
  })

  afterEach(() => {
    clearCart()
  })

  describe('Add to Cart Flow', () => {
    it('should add product from product page to cart', () => {
      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Designer Silk Saree',
        price: 5999,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c'
      }

      const result = addToCart(product)

      expect(result.success).toBe(true)
      expect(result.cart.length).toBe(1)

      const cart = getCart()
      expect(cart.length).toBe(1)
      expect(cart[0].productId).toBe('1')
    })

    it('should handle adding multiple products', () => {
      const product1: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Silk Saree',
        price: 5999,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/image1.jpg'
      }

      const product2: CartItem = {
        id: '2-L-Blue',
        productId: '2',
        name: 'Cotton Kurta',
        price: 1299,
        quantity: 2,
        size: 'L',
        color: 'Blue',
        image: '/image2.jpg'
      }

      addToCart(product1)
      addToCart(product2)

      const cart = getCart()
      expect(cart.length).toBe(2)
      
      const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      expect(total).toBe(8597) // 5999 + (1299 * 2)
    })

    it('should merge quantities for same product variant', () => {
      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Silk Saree',
        price: 5999,
        quantity: 2,
        size: 'M',
        color: 'Red',
        image: '/image.jpg'
      }

      addToCart(product)
      addToCart(product)

      const cart = getCart()
      expect(cart.length).toBe(1)
      expect(cart[0].quantity).toBe(4)
    })
  })

  describe('Guest User Cart', () => {
    it('should persist cart in localStorage for guest users', () => {
      const guestUser = {
        id: 'guest-123456789',
        role: 'GUEST'
      }

      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Test Product',
        price: 1000,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }

      addToCart(product)

      // Simulate page refresh
      const cart = getCart()
      expect(cart.length).toBe(1)
      expect(cart[0].productId).toBe('1')
    })

    it('should maintain cart across page navigation', () => {
      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Test Product',
        price: 1000,
        quantity: 2,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }

      addToCart(product)

      // Simulate navigation
      const cartOnNewPage = getCart()
      expect(cartOnNewPage.length).toBe(1)
      expect(cartOnNewPage[0].quantity).toBe(2)
    })
  })

  describe('Cart Calculations', () => {
    it('should calculate subtotal correctly', () => {
      const products: CartItem[] = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 1500, quantity: 2, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2-L-Blue', productId: '2', name: 'Item 2', price: 800, quantity: 3, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]

      products.forEach(p => addToCart(p))

      const cart = getCart()
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

      expect(subtotal).toBe(5400) // (1500*2) + (800*3)
    })

    it('should apply 18% GST', () => {
      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Test Product',
        price: 1000,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }

      addToCart(product)

      const cart = getCart()
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      const tax = Math.round(subtotal * 0.18)

      expect(tax).toBe(180)
    })

    it('should provide free shipping over ₹500', () => {
      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Expensive Product',
        price: 600,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }

      addToCart(product)

      const cart = getCart()
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      const shipping = subtotal >= 500 ? 0 : 50

      expect(shipping).toBe(0)
    })

    it('should charge ₹50 shipping under ₹500', () => {
      const product: CartItem = {
        id: '1-M-Red',
        productId: '1',
        name: 'Cheap Product',
        price: 400,
        quantity: 1,
        size: 'M',
        color: 'Red',
        image: '/test.jpg'
      }

      addToCart(product)

      const cart = getCart()
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      const shipping = subtotal >= 500 ? 0 : 50

      expect(shipping).toBe(50)
    })
  })

  describe('Checkout Flow', () => {
    it('should prepare cart data for checkout', () => {
      const products: CartItem[] = [
        { id: '1-M-Red', productId: '1', name: 'Item 1', price: 3000, quantity: 1, size: 'M', color: 'Red', image: '/1.jpg' },
        { id: '2-L-Blue', productId: '2', name: 'Item 2', price: 1500, quantity: 2, size: 'L', color: 'Blue', image: '/2.jpg' }
      ]

      products.forEach(p => addToCart(p))

      const cart = getCart()
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      const tax = Math.round(subtotal * 0.18)
      const shipping = subtotal >= 500 ? 0 : 50
      const total = subtotal + tax + shipping

      const checkoutData = {
        items: cart,
        subtotal,
        tax,
        shipping,
        total,
        itemCount: cart.reduce((sum, item) => sum + item.quantity, 0)
      }

      expect(checkoutData.items.length).toBe(2)
      expect(checkoutData.subtotal).toBe(6000)
      expect(checkoutData.tax).toBe(1080)
      expect(checkoutData.shipping).toBe(0)
      expect(checkoutData.total).toBe(7080)
      expect(checkoutData.itemCount).toBe(3)
    })
  })
})
