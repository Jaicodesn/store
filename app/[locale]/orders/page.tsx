import Link from 'next/link'
import { Package } from 'lucide-react'

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-serif mb-8 text-center">My Orders</h1>
        
        <div className="text-center py-16">
          <Package size={64} className="mx-auto text-gray-300 mb-6" />
          <p className="text-gray-600 mb-6">You haven't placed any orders yet</p>
          <Link
            href="/"
            className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-8 py-3 text-sm uppercase tracking-wider transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
