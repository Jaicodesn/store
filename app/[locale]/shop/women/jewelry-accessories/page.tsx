'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function JewelryAccessoriesPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Link */}
        <Link 
          href="/shop/women" 
          className="inline-flex items-center text-earth-teal hover:text-earth-slate mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Women's Collection
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-4">
            Jewelry & Accessories
          </h1>
          <p className="text-gray-600 text-lg">Exquisite jewelry and accessories to complete your look</p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => {
            const id = 400 + i;
            const price = 2500 + i * 300;
            const originalPrice = Math.floor(price * 1.4);
            
            return (
              <Link 
                key={id} 
                href={`/product/${id}`}
                className="group cursor-pointer block"
              >
                <div className="aspect-[3/4] bg-gradient-to-br from-rose-300 via-pink-300 to-purple-300 mb-4 overflow-hidden rounded-lg shadow-md group-hover:shadow-xl transition-all border border-gray-200">
                  <div className="w-full h-full flex items-center justify-center text-white text-7xl font-bold drop-shadow-lg">
                    {id}
                  </div>
                </div>
                <h3 className="text-base text-gray-900 mb-2 font-semibold">
                  Jewelry Set {i + 1}
                </h3>
                <div className="flex items-center gap-2">
                  <p className="text-earth-teal font-bold text-lg">₹{price.toLocaleString()}</p>
                  <p className="text-sm text-gray-400 line-through">₹{originalPrice.toLocaleString()}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
