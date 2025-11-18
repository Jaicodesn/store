'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function WomenTopsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/shop/women" className="inline-flex items-center gap-2 text-earth-teal hover:text-earth-teal mb-6 md:mb-8 text-sm md:text-base">
          <ArrowLeft size={18} className="md:w-5 md:h-5" />
          Back to Women's Collection
        </Link>
        
        <h1 className="text-3xl md:text-4xl font-serif text-center mb-8 md:mb-12">Tops</h1>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Link key={i} href={`/product/${200 + i}`} className="group cursor-pointer block">
              <div className="aspect-[3/4] bg-gradient-to-br from-rose-300 via-pink-300 to-purple-300 mb-4 overflow-hidden rounded-lg shadow-md group-hover:shadow-xl transition-all border border-gray-200">
                <div className="w-full h-full flex items-center justify-center text-white text-7xl font-bold drop-shadow-lg">
                  {i}
                </div>
              </div>
              <h3 className="text-base text-gray-900 mb-2 font-semibold">Stylish Top {i}</h3>
              <div className="flex items-center gap-2">
                <p className="text-earth-teal font-bold text-lg">₹{(1200 + i * 200)}</p>
                <p className="text-sm text-gray-400 line-through">₹{(1800 + i * 200)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
