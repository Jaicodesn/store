'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingCart, User, Search, Menu, X, Heart } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const categories = [
  { name: 'Women', href: '/shop/women', subcategories: ['Dresses', 'Tops', 'Bottoms', 'Outerwear', 'Sarees', 'Silk Sarees', 'Cotton Sarees', 'Designer Sarees', 'Salwar Suits', 'Salwar Kameez', 'Patiala Suits', 'Lehengas & Ghagras', 'Kurtis & Kurtas', 'Dupattas & Stoles', 'Ethnic Outerwear', 'Jewelry & Accessories'] },
  { name: 'Men', href: '/shop/men', subcategories: ['Shirts', 'Pants', 'Jackets', 'Shoes', 'Kurtas & Sherwanis', 'Pathani Suits', 'Nehru Jackets', 'Dhotis & Mundus', 'Ethnic Pants', 'Traditional Shirts', 'Indo-Western', 'Accessories'] },
  { name: 'Kids', href: '/shop/kids', subcategories: ['Boys', 'Girls', 'Baby', 'Shoes', 'Boys Kurta Sets', 'Girls Lehengas', 'Ethnic Dresses', 'Traditional Wear', 'Festive Collections', 'Accessories'] },
  { name: 'Sale', href: '/shop/sale' },
]

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    // Load cart count on mount
    updateCartCount()

    // Listen for cart updates
    const handleCartUpdate = () => {
      updateCartCount()
    }

    window.addEventListener('cartUpdated', handleCartUpdate)
    return () => window.removeEventListener('cartUpdated', handleCartUpdate)
  }, [])

  const updateCartCount = () => {
    try {
      const cart = localStorage.getItem('vasudha_cart')
      if (cart) {
        const cartItems = JSON.parse(cart)
        const count = cartItems.reduce((total: number, item: any) => total + (item.quantity || 0), 0)
        setCartCount(count)
      } else {
        setCartCount(0)
      }
    } catch (error) {
      console.error('Error updating cart count:', error)
      setCartCount(0)
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Main Header */}
      <div className="bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo - Center on mobile, left on desktop */}
            <div className="flex-1 md:flex-initial">
              <Link href="/" className="flex items-center justify-center md:justify-start hover:opacity-80 transition-opacity">
                <div className="text-2xl md:text-3xl font-serif tracking-wider">
                  <span className="text-gray-900">Vasudh</span>
                  <span className="text-earth-teal">ā</span>
                </div>
              </Link>
            </div>
            
            {/* Navigation Icons */}
            <div className="flex items-center gap-6">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="text-gray-700 hover:text-earth-teal transition-colors"
              >
                <Search size={20} />
              </button>
              
              {/* Wishlist */}
              <Link href="/wishlist" className="hidden md:block text-gray-700 hover:text-earth-teal transition-colors">
                <Heart size={20} />
              </Link>
              
              {/* Account */}
              <Link href="/account" className="hidden md:block text-gray-700 hover:text-earth-teal transition-colors">
                <User size={20} />
              </Link>
              
              {/* Cart */}
              <Link href="/cart" className="text-gray-700 hover:text-earth-teal transition-colors relative">
                <ShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-earth-water/300 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
              
              {/* Mobile Menu */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden text-gray-700"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Navigation */}
      <div className="bg-gray-800 text-white text-sm">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setCategoryOpen(!categoryOpen)}
              className="flex items-center gap-2 hover:ring-1 ring-white/30 rounded px-2 py-1"
            >
              <Menu size={18} />
              <span className="font-bold">Shop</span>
            </button>

          </div>
        </div>
      </div>

      {/* All Categories Sidebar */}
      <AnimatePresence>
        {categoryOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setCategoryOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween' }}
              className="fixed inset-y-0 left-0 w-80 bg-white shadow-xl z-50 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-8">
                  <span className="text-lg font-serif">Shop</span>
                  <button onClick={() => setCategoryOpen(false)}>
                    <X size={24} />
                  </button>
                </div>
                <nav className="space-y-6">
                  {categories.map((category) => (
                    <div key={category.name}>
                      <Link
                        href={category.href}
                        className="block text-gray-900 hover:text-earth-teal font-medium py-2 uppercase tracking-wide"
                        onClick={() => setCategoryOpen(false)}
                      >
                        {category.name}
                      </Link>
                      {category.subcategories && (
                        <div className="ml-4 mt-2 space-y-2">
                          {category.subcategories.map((sub) => (
                            <Link
                              key={sub}
                              href={`${category.href}/${sub.toLowerCase().replace(/\s+/g, '-')}`}
                              className="block text-sm text-gray-600 hover:text-earth-teal py-1"
                              onClick={() => setCategoryOpen(false)}
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween' }}
              className="fixed inset-y-0 right-0 w-80 bg-white shadow-xl z-50 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-8">
                  <span className="text-lg font-serif">Menu</span>
                  <button onClick={() => setMobileMenuOpen(false)}>
                    <X size={24} />
                  </button>
                </div>
                <nav className="space-y-6">
                  {categories.map((category) => (
                    <div key={category.name}>
                      <Link
                        href={category.href}
                        className="block text-gray-900 hover:text-earth-teal font-medium py-2 uppercase tracking-wide"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {category.name}
                      </Link>
                      {category.subcategories && (
                        <div className="ml-4 mt-2 space-y-2">
                          {category.subcategories.map((sub) => (
                            <Link
                              key={sub}
                              href={`${category.href}/${sub.toLowerCase().replace(/\s+/g, '-')}`}
                              className="block text-sm text-gray-600 hover:text-earth-teal py-1"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </nav>
              </div>
            </motion.div>
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setMobileMenuOpen(false)}
            />
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
