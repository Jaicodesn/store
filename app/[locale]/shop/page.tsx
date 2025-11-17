import Link from 'next/link'

const categories = [
  { name: 'Women', href: '/shop/women', image: 'bg-rose-100' },
  { name: 'Men', href: '/shop/men', image: 'bg-blue-100' },
  { name: 'Kids', href: '/shop/kids', image: 'bg-yellow-100' },
]

export default function ShopPage() {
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
              <div className={`aspect-[3/4] ${category.image}`}></div>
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
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="group cursor-pointer">
                <div className="aspect-[3/4] bg-gray-100 mb-4 overflow-hidden">
                  <div className="w-full h-full bg-gradient-to-br from-rose-100 to-pink-100 group-hover:scale-105 transition-transform duration-500" />
                </div>
                <h3 className="text-sm text-gray-900 mb-2 line-clamp-2">Product Name {i}</h3>
                <p className="text-rose-600 font-semibold">US${(200 + i * 50)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
