'use client'

import { useState } from 'react'
import Link from 'next/link'
import { User, Package, Heart, MapPin, CreditCard, Settings, Plus } from 'lucide-react'

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState('overview')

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
                    ? 'bg-rose-500 text-white'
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
                    ? 'bg-rose-500 text-white'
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
                    ? 'bg-rose-500 text-white'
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
                    ? 'bg-rose-500 text-white'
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
                    ? 'bg-rose-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Settings size={18} />
                <span className="text-sm">Settings</span>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="md:col-span-3">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">Welcome back!</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="font-semibold mb-2">Account Details</h3>
                    <p className="text-sm text-gray-600 mb-1">John Doe</p>
                    <p className="text-sm text-gray-600">john@example.com</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="font-semibold mb-2">Recent Orders</h3>
                    <p className="text-sm text-gray-600">No recent orders</p>
                    <Link href="/shop" className="text-sm text-rose-500 hover:text-rose-600">
                      Start Shopping →
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">My Orders</h2>
                <div className="text-center py-12">
                  <Package size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-600 mb-4">You haven't placed any orders yet</p>
                  <Link
                    href="/shop"
                    className="inline-block bg-rose-500 hover:bg-rose-600 text-white px-6 py-2 rounded text-sm uppercase tracking-wider transition-colors"
                  >
                    Start Shopping
                  </Link>
                </div>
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
                <button className="border-2 border-dashed border-gray-300 rounded-lg p-8 w-full text-center hover:border-rose-300 transition-colors">
                  <Plus size={32} className="mx-auto text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">Add New Address</span>
                </button>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="text-2xl font-serif mb-6">Account Settings</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name</label>
                    <input
                      type="text"
                      defaultValue="John Doe"
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-rose-300"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <input
                      type="email"
                      defaultValue="john@example.com"
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-rose-300"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-rose-300"
                    />
                  </div>
                  <button className="bg-rose-500 hover:bg-rose-600 text-white px-6 py-2 rounded text-sm uppercase tracking-wider transition-colors">
                    Save Changes
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
