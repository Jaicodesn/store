import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/prisma'

const categories = [
  { name: 'Women', href: '/shop/women', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80' },
  { name: 'Men', href: '/shop/men', image: 'https://images.unsplash.com/photo-1622122201714-77da0ca8e5d2?w=800&q=80' },
  { name: 'Kids', href: '/shop/kids', image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=800&q=80' },
]

export default async function ShopPage() {
  // Fetch featured products from database
  const featuredProducts = await prisma.product.findMany({
    where: { featured: true },
    take: 8,
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-3xl md:text-4xl font-serif text-center mb-8 md:mb-12">Shop By Category</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-12 md:mb-16">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group relative overflow-hidden rounded-lg"
            >
              <div className="aspect-[3/4] relative">
                <Image
                  src={category.image}
                  alt={`${category.name} Collection`}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-2xl md:text-3xl font-serif uppercase tracking-wider">
                  {category.name}
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <h2 className="text-xl md:text-2xl font-serif mb-6 md:mb-8">Featured Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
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
                    <div className="w-full h-full bg-gradient-to-br from-rose-100 to-pink-100" />
                  )}
                </div>
                <h3 className="text-sm text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                <div className="flex items-center gap-2 justify-center">
                  <p className="text-earth-teal font-semibold">₹{product.price.toLocaleString()}</p>
                  {product.comparePrice && product.comparePrice > product.price && (
                    <p className="text-gray-400 text-sm line-through">₹{product.comparePrice.toLocaleString()}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
