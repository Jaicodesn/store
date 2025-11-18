'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function MenShopPage() {
  const [activeCategory, setActiveCategory] = useState('All')
  
  const subcategories = [
    { name: 'All', href: '/shop/men' },
    { name: 'Shirts', href: '/shop/men/shirts' },
    { name: 'Pants', href: '/shop/men/pants' },
    { name: 'Jackets', href: '/shop/men/jackets' },
    { name: 'Shoes', href: '/shop/men/shoes' },
    { name: 'Kurtas & Sherwanis', href: '/shop/men/kurtas-sherwanis' },
    { name: 'Pathani Suits', href: '/shop/men/pathani-suits' },
    { name: 'Nehru Jackets', href: '/shop/men/nehru-jackets' },
    { name: 'Dhotis & Mundus', href: '/shop/men/dhotis-mundus' },
    { name: 'Ethnic Pants', href: '/shop/men/ethnic-pants' },
    { name: 'Traditional Shirts', href: '/shop/men/traditional-shirts' },
    { name: 'Indo-Western', href: '/shop/men/indo-western' },
    { name: 'Accessories', href: '/shop/men/accessories' },
  ]
  
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-3xl md:text-4xl font-serif text-center mb-8 md:mb-12">Men's Collection</h1>
        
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
              <div className="aspect-[3/4] bg-gradient-to-br from-blue-300 via-indigo-300 to-purple-300 mb-4 overflow-hidden rounded-lg shadow-md group-hover:shadow-xl transition-all border border-gray-200">
                <div className="w-full h-full flex items-center justify-center text-white text-7xl font-bold drop-shadow-lg">
                  {i}
                </div>
              </div>
              <h3 className="text-base text-gray-900 mb-2 font-semibold">Stylish Men's Product {i}</h3>
              <div className="flex items-center gap-2">
                <p className="text-earth-teal font-bold text-lg">₹{(180 + i * 30) * 80}</p>
                <p className="text-sm text-gray-400 line-through">₹{(180 + i * 30) * 100}</p>
              </div>
            </Link>
          ))}
          </div>
        </div>
      </div>
    </div>
  )
}
