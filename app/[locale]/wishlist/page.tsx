'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, X } from 'lucide-react'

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
              className="inline-block bg-rose-500 hover:bg-rose-600 text-white px-8 py-3 text-sm uppercase tracking-wider transition-colors"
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
                    <p className="text-rose-600 font-semibold mb-2">${item.price}</p>
                    {item.inStock ? (
                      <button className="w-full border-2 border-gray-900 text-gray-900 py-2 text-xs uppercase tracking-wider hover:bg-gray-900 hover:text-white transition-colors">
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
