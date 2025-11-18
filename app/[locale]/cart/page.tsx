'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Package, X, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'

interface CartItem {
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

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load cart from localStorage
    const savedCart = localStorage.getItem('vasudha_cart')
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart))
      } catch (error) {
        console.error('Error loading cart:', error)
        localStorage.removeItem('vasudha_cart')
      }
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    // Save cart to localStorage whenever it changes
    if (!loading) {
      localStorage.setItem('vasudha_cart', JSON.stringify(cartItems))
    }
  }, [cartItems, loading])

  const removeItem = (id: string) => {
    setCartItems(cartItems.filter(item => item.id !== id))
    toast.success('Item removed from cart')
  }

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return
    setCartItems(cartItems.map(item =>
      item.id === id ? { ...item, quantity: newQuantity } : item
    ))
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = subtotal * 0.18 // 18% GST in India
  const shipping = subtotal > 500 ? 0 : 50 // Free shipping over ₹500
  const total = subtotal + tax + shipping

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading cart...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-3xl md:text-4xl font-serif mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ShoppingBag size={64} className="mx-auto mb-4 text-gray-300" />
            <h2 className="text-2xl font-serif mb-2 text-gray-900">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Discover beautiful ethnic wear for your wardrobe</p>
            <Link
              href="/shop"
              className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-8 py-3 rounded-lg transition-colors font-medium"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white p-4 md:p-6 rounded-lg shadow-sm">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <Link href={`/product/${item.productId}`} className="flex-shrink-0">
                      <div className="w-24 h-24 md:w-32 md:h-32 bg-gray-100 rounded-lg overflow-hidden relative">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-rose-100 to-pink-100" />
                        )}
                      </div>
                    </Link>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/product/${item.productId}`}>
                        <h3 className="font-semibold text-lg mb-1 hover:text-earth-teal transition-colors line-clamp-2">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="text-gray-600 text-sm mb-2">
                        Size: {item.size} | Color: {item.color}
                      </p>
                      <div className="flex items-center gap-2 mb-3">
                        <p className="text-earth-teal font-bold text-lg">₹{item.price.toLocaleString()}</p>
                        {item.comparePrice && item.comparePrice > item.price && (
                          <p className="text-gray-400 text-sm line-through">₹{item.comparePrice.toLocaleString()}</p>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-4">
                        <div className="flex items-center border border-gray-300 rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                          >
                            -
                          </button>
                          <span className="w-12 text-center font-semibold text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-600"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                        >
                          <X size={16} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-lg shadow-sm sticky top-4">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} items)</span>
                    <span className="font-semibold">₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax (18% GST)</span>
                    <span className="font-semibold">₹{Math.round(tax).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold text-green-600">
                      {shipping === 0 ? 'FREE' : `₹${shipping}`}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-gray-500">
                      Add ₹{(500 - subtotal).toLocaleString()} more for FREE shipping
                    </p>
                  )}
                </div>
                <div className="flex justify-between items-center mb-6 text-lg">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-earth-teal text-2xl">₹{Math.round(total).toLocaleString()}</span>
                </div>
                <Link
                  href="/checkout"
                  className="block w-full bg-earth-water/300 hover:bg-earth-teal text-white text-center py-3 rounded-lg font-semibold transition-colors mb-3"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  href="/shop"
                  className="block w-full text-center text-earth-teal hover:text-earth-slate font-medium transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
