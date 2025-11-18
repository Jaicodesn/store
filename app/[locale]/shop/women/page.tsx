'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function WomenShopPage() {
  const [activeCategory, setActiveCategory] = useState('All')
  
  const subcategories = [
    { name: 'All', href: '/shop/women' },
    { name: 'Dresses', href: '/shop/women/dresses' },
    { name: 'Tops', href: '/shop/women/tops' },
    { name: 'Bottoms', href: '/shop/women/bottoms' },
    { name: 'Outerwear', href: '/shop/women/outerwear' },
    { name: 'Sarees', href: '/shop/women/sarees' },
    { name: 'Silk Sarees', href: '/shop/women/silk-sarees' },
    { name: 'Cotton Sarees', href: '/shop/women/cotton-sarees' },
    { name: 'Designer Sarees', href: '/shop/women/designer-sarees' },
    { name: 'Salwar Suits', href: '/shop/women/salwar-suits' },
    { name: 'Salwar Kameez', href: '/shop/women/salwar-kameez' },
    { name: 'Patiala Suits', href: '/shop/women/patiala-suits' },
    { name: 'Lehengas & Ghagras', href: '/shop/women/lehengas-ghagras' },
    { name: 'Kurtis & Kurtas', href: '/shop/women/kurtis-kurtas' },
    { name: 'Dupattas & Stoles', href: '/shop/women/dupattas-stoles' },
    { name: 'Ethnic Outerwear', href: '/shop/women/ethnic-outerwear' },
    { name: 'Jewelry & Accessories', href: '/shop/women/jewelry-accessories' },
  ]
  
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-3xl md:text-4xl font-serif text-center mb-8 md:mb-12">Women's Collection</h1>
        
        {/* Category Navigation */}
        <div className="mb-8 md:mb-12">
          <div className="flex flex-wrap gap-2 md:gap-3 justify-center max-w-5xl mx-auto">
            {subcategories.map((category) => (
              <Link
                key={category.name}
                href={category.href}
                onClick={() => setActiveCategory(category.name)}
                className={`px-4 md:px-5 py-1.5 md:py-2 rounded-full text-xs md:text-sm transition-colors ${
                  activeCategory === category.name
                    ? 'bg-earth-water/300 text-white hover:bg-earth-teal'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </Link>
            ))}
          </div>
          <p className="text-center text-gray-600 mt-3 md:mt-4 text-sm md:text-base">Showing: {activeCategory}</p>
        </div>

        {/* Products Section */}
        <div>
          <h2 className="text-xl md:text-2xl font-serif mb-6 md:mb-8 text-gray-900">Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
            <Link key={i} href={`/product/${i}`} className="group cursor-pointer block">
              <div className="aspect-[3/4] bg-gradient-to-br from-rose-300 via-pink-300 to-purple-300 mb-4 overflow-hidden rounded-lg shadow-md group-hover:shadow-xl transition-all border border-gray-200">
                <div className="w-full h-full flex items-center justify-center text-white text-7xl font-bold drop-shadow-lg">
                  {i}
                </div>
              </div>
              <h3 className="text-base text-gray-900 mb-2 font-semibold">Elegant Women's Product {i}</h3>
              <div className="flex items-center gap-2">
                <p className="text-earth-teal font-bold text-lg">₹{(150 + i * 25) * 80}</p>
                <p className="text-sm text-gray-400 line-through">₹{(150 + i * 25) * 100}</p>
              </div>
            </Link>
          ))}
          </div>
        </div>
      </div>
    </div>
  )
}
