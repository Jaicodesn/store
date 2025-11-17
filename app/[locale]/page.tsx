import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, TrendingUp, Shield, Truck, Headphones } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="relative bg-rose-50 mb-12">
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-gray-900 mb-6">
            Discover Timeless Elegance
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Exquisite collection of ethnic and contemporary wear
          </p>
          <Link
            href="/shop"
            className="inline-block bg-rose-500 hover:bg-rose-600 text-white px-10 py-4 text-sm uppercase tracking-wider transition-colors"
          >
            Shop Collection
          </Link>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="mb-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-serif text-center mb-12 text-gray-900">Featured Collections</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/shop/women" className="group relative overflow-hidden">
              <div className="aspect-[3/4] bg-rose-100"></div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-2xl font-serif uppercase tracking-wider">Women</span>
              </div>
            </Link>
            <Link href="/shop/men" className="group relative overflow-hidden">
              <div className="aspect-[3/4] bg-blue-100"></div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-2xl font-serif uppercase tracking-wider">Men</span>
              </div>
            </Link>
            <Link href="/shop/kids" className="group relative overflow-hidden">
              <div className="aspect-[3/4] bg-yellow-100"></div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-2xl font-serif uppercase tracking-wider">Kids</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mb-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-serif text-center mb-12 text-gray-900">Best Sellers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group cursor-pointer">
                <div className="aspect-[3/4] bg-gray-100 mb-4 overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-br from-rose-100 to-pink-100 group-hover:scale-105 transition-transform duration-500" />
                </div>
                <h3 className="text-sm text-gray-900 mb-2 line-clamp-2">Product Name {i}</h3>
                <p className="text-rose-600 font-semibold">US${(250 + i * 50)}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/shop" className="inline-block border-2 border-gray-900 text-gray-900 px-10 py-3 text-sm uppercase tracking-wider hover:bg-gray-900 hover:text-white transition-colors">
              See All Products
            </Link>
          </div>
        </div>
      </section>


    </div>
  )
}
