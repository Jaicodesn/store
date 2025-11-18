import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, TrendingUp, Shield, Truck, Headphones } from 'lucide-react'
import { prisma } from '@/lib/prisma'

export default async function HomePage() {
  // Fetch featured and trending products from database
  const featuredProducts = await prisma.product.findMany({
    where: { featured: true },
    take: 4,
    orderBy: { createdAt: 'desc' },
  })

  const trendingProducts = await prisma.product.findMany({
    where: { trending: true },
    take: 8,
    orderBy: { createdAt: 'desc' },
  })
  return (
    <div className="bg-earth-snow">
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-earth-water via-earth-snow to-earth-peach/20 mb-12">
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-earth-slate mb-6">
            Discover Timeless Elegance
          </h1>
          <p className="text-lg md:text-xl text-earth-slate/80 mb-8 max-w-2xl mx-auto">
            Exquisite collection of ethnic and contemporary wear
          </p>
          <Link
            href="/shop"
            className="inline-block bg-earth-slate hover:bg-earth-peach text-white px-10 py-4 text-sm uppercase tracking-wider transition-colors shadow-lg hover:shadow-xl"
          >
            Shop Collection
          </Link>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mb-16 py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-serif text-center mb-12 text-earth-slate">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link href="/shop/women" className="group relative overflow-hidden rounded-lg">
              <div className="aspect-[3/4] relative">
                <Image
                  src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800"
                  alt="Women's Collection"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-3xl font-serif uppercase tracking-wider">Women</span>
              </div>
            </Link>
            <Link href="/shop/men" className="group relative overflow-hidden rounded-lg">
              <div className="aspect-[3/4] relative">
                <Image
                  src="https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800"
                  alt="Men's Collection"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-3xl font-serif uppercase tracking-wider">Men</span>
              </div>
            </Link>
            <Link href="/shop/kids" className="group relative overflow-hidden rounded-lg">
              <div className="aspect-[3/4] relative">
                <Image
                  src="https://images.unsplash.com/photo-1621452773781-0f992fd1f5cb?w=800"
                  alt="Kids Collection"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-3xl font-serif uppercase tracking-wider">Kids</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mb-16 py-12 bg-earth-peach/10">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-serif text-center mb-4 text-earth-slate">Featured Collection</h2>
          <p className="text-center text-earth-teal mb-12 text-sm uppercase tracking-wider">Handpicked for You</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`} className="group cursor-pointer">
                <div className="aspect-[3/4] bg-gray-100 mb-4 overflow-hidden relative">
                  {product.images[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-earth-water to-earth-peach" />
                  )}
                </div>
                <h3 className="text-sm text-earth-slate mb-2 line-clamp-2">{product.name}</h3>
                <div className="flex items-center gap-2">
                  <p className="text-earth-teal font-semibold">₹{product.price.toLocaleString()}</p>
                  {product.comparePrice && (
                    <p className="text-gray-400 line-through text-sm">₹{product.comparePrice.toLocaleString()}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="mb-16 bg-earth-water/30 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-serif text-center mb-12 text-earth-slate">Trending Now</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trendingProducts.slice(0, 8).map((product) => (
              <Link key={product.id} href={`/product/${product.id}`} className="group cursor-pointer">
                <div className="aspect-[3/4] bg-white mb-4 overflow-hidden relative">
                  {product.images[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-earth-teal to-earth-peach" />
                  )}
                </div>
                <h3 className="text-sm text-earth-slate mb-2 line-clamp-2">{product.name}</h3>
                <div className="flex items-center gap-2">
                  <p className="text-earth-teal font-semibold">₹{product.price.toLocaleString()}</p>
                  {product.comparePrice && (
                    <p className="text-gray-400 line-through text-sm">₹{product.comparePrice.toLocaleString()}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/shop" className="inline-block border-2 border-earth-slate text-earth-slate px-10 py-3 text-sm uppercase tracking-wider hover:bg-earth-slate hover:text-white transition-colors">
              See All Products
            </Link>
          </div>
        </div>
      </section>


    </div>
  )
}
