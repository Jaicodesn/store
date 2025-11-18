'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { User, Package, Heart, MapPin, CreditCard, Settings, Plus, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AccountPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('overview')
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in
    const userData = localStorage.getItem('vasudha_user')
    const token = localStorage.getItem('vasudha_token')

    if (!userData || !token) {
      toast.error('Please login to access your account')
      router.push('/login')
      return
    }

    try {
      setUser(JSON.parse(userData))
    } catch (error) {
      console.error('Error parsing user data:', error)
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('vasudha_token')
    localStorage.removeItem('vasudha_user')
    toast.success('Logged out successfully')
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-serif mb-8 text-center">My Account</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="md:col-span-1">
            <div className="bg-neutral-50 rounded-lg p-4 space-y-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-earth-water/300 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <User size={18} />
                <span className="text-sm">Overview</span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition-colors ${
                  activeTab === 'orders'
                    ? 'bg-earth-water/300 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Package size={18} />
                <span className="text-sm">Orders</span>
              </button>
              <button
                onClick={() => setActiveTab('wishlist')}
                className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition-colors ${
                  activeTab === 'wishlist'
                    ? 'bg-earth-water/300 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Heart size={18} />
                <span className="text-sm">Wishlist</span>
              </button>
              <button
                onClick={() => setActiveTab('addresses')}
                className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition-colors ${
                  activeTab === 'addresses'
                    ? 'bg-earth-water/300 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <MapPin size={18} />
                <span className="text-sm">Addresses</span>
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full text-left px-4 py-3 rounded flex items-center gap-3 transition-colors ${
                  activeTab === 'settings'
                    ? 'bg-earth-water/300 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings size={18} />
                <span className="text-sm">Settings</span>
              </button>
              {user.role !== 'GUEST' && (
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 rounded flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={18} />
                  <span className="text-sm">Logout</span>
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="md:col-span-3">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">Welcome back!</h2>
                
                {/* Guest User Notice */}
                {user.role === 'GUEST' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-blue-900 mb-1">Browsing as Guest</h4>
                        <p className="text-sm text-blue-700 mb-2">Create an account to save your preferences, track orders, and enjoy exclusive benefits!</p>
                        <Link href="/signup" className="text-sm font-medium text-blue-600 hover:text-blue-800 underline">
                          Create Account →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="font-semibold mb-2">Account Details</h3>
                    <p className="text-sm text-gray-600 mb-1">{user.name}</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                    <p className="text-xs text-gray-400 mt-2">Role: {user.role}</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="font-semibold mb-2">Recent Orders</h3>
                    <p className="text-sm text-gray-600">No recent orders</p>
                    <Link href="/shop" className="text-sm text-earth-teal hover:text-earth-teal">
                      Start Shopping →
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">My Orders</h2>
                {user.role === 'GUEST' ? (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <Package size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600 mb-4">Guest users cannot track orders</p>
                    <p className="text-sm text-gray-500 mb-4">Create an account to place and track orders</p>
                    <Link
                      href="/signup"
                      className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-6 py-2 rounded text-sm uppercase tracking-wider transition-colors"
                    >
                      Create Account
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Package size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600 mb-4">You haven't placed any orders yet</p>
                    <Link
                      href="/shop"
                      className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-6 py-2 rounded text-sm uppercase tracking-wider transition-colors"
                    >
                      Start Shopping
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">My Wishlist</h2>
                <div className="text-center py-12">
                  <Heart size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600">Your wishlist is empty</p>
                </div>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">Saved Addresses</h2>
                <button className="border-2 border-dashed border-gray-300 rounded-lg p-8 w-full text-center hover:border-earth-water transition-colors">
                  <Plus size={32} className="mx-auto text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Add New Address</span>
                </button>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">Account Settings</h2>
                {user.role === 'GUEST' ? (
                  <div className="bg-gray-50 rounded-lg p-8 text-center">
                    <Settings size={48} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600 mb-4">Guest users cannot modify settings</p>
                    <p className="text-sm text-gray-500 mb-4">Create an account to customize your preferences</p>
                    <Link
                      href="/signup"
                      className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-6 py-2 rounded text-sm uppercase tracking-wider transition-colors"
                    >
                      Create Account
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Full Name</label>
                      <input
                        type="text"
                        defaultValue={user.name}
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-earth-water"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <input
                        type="email"
                        defaultValue={user.email}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-earth-water bg-gray-50"
                      />
                      <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <input
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-earth-water"
                      />
                    </div>
                    <button className="bg-earth-water/300 hover:bg-earth-teal text-white px-6 py-2 rounded text-sm uppercase tracking-wider transition-colors">
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
