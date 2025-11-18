'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, X } from 'lucide-react'
import toast from 'react-hot-toast'

interface WishlistItem {
  id: string
  name: string
  price: number
  image?: string
  inStock: boolean
}

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([
    // Example items - replace with actual wishlist data
    {
      id: '1',
      name: 'Designer Lehenga',
      price: 525,
      inStock: true,
    },
    {
      id: '2',
      name: 'Silk Saree',
      price: 299,
      inStock: true,
    },
  ])

  const removeItem = (id: string) => {
    setWishlistItems(items => items.filter(item => item.id !== id))
    toast.success('Removed from wishlist')
  }

  const handleAddToCart = (item: WishlistItem) => {
    // Get existing cart from localStorage
    const existingCart = localStorage.getItem('vasudha_cart')
    let cart = existingCart ? JSON.parse(existingCart) : []

    // For wishlist items, we don't have size/color, so use default values
    const cartItem = {
      id: `${item.id}-default`,
      productId: item.id,
      name: item.name,
      price: item.price,
      comparePrice: undefined,
      quantity: 1,
      size: 'M', // Default size
      color: 'Default',
      image: item.image || '/placeholder-image.jpg',
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex((cartItem: any) => cartItem.id === `${item.id}-default`)

    if (existingItemIndex > -1) {
      // Update quantity if item exists
      cart[existingItemIndex].quantity += 1
      toast.success('Cart updated!')
    } else {
      // Add new item to cart
      cart.push(cartItem)
      toast.success('Added to cart!')
    }

    // Save cart to localStorage
    localStorage.setItem('vasudha_cart', JSON.stringify(cart))
    
    // Dispatch event to update cart icon
    window.dispatchEvent(new Event('cartUpdated'))
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-serif mb-8 text-center">My Wishlist</h1>

        {wishlistItems.length === 0 ? (
          <div className="text-center py-16">
            <Heart size={64} className="mx-auto text-gray-300 mb-6" />
            <p className="text-gray-600 mb-6">Your wishlist is empty</p>
            <Link
              href="/"
              className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-8 py-3 text-sm uppercase tracking-wider transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <p className="text-center text-gray-600 mb-8">
              {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} in your wishlist
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {wishlistItems.map(item => (
                <div key={item.id} className="group relative">
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute top-2 right-2 z-10 bg-white rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={16} className="text-gray-600" />
                  </button>
                  <Link href={`/product/${item.id}`} className="block">
                    <div className="aspect-[3/4] bg-gray-100 mb-4 rounded overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-br from-rose-100 to-pink-100"></div>
                    </div>
                    <h3 className="text-sm text-gray-900 mb-2 line-clamp-2">{item.name}</h3>
                    <p className="text-earth-teal font-semibold mb-2">₹{item.price.toLocaleString('en-IN')}</p>
                    {item.inStock ? (
                      <button 
                        onClick={(e) => {
                          e.preventDefault()
                          handleAddToCart(item)
                        }}
                        className="w-full border-2 border-gray-900 text-gray-900 py-2 text-xs uppercase tracking-wider hover:bg-gray-900 hover:text-white transition-colors"
                      >
                        Add to Cart
                      </button>
                    ) : (
                      <p className="text-xs text-gray-500">Out of Stock</p>
                    )}
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
