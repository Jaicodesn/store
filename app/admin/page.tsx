'use client'

import { useState } from 'react'
import { Package, TrendingUp, DollarSign, Users, AlertCircle, Plus } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const mockData = {
  stats: {
    totalRevenue: 45230,
    totalOrders: 342,
    totalProducts: 156,
    lowStockItems: 8,
  },
  salesData: [
    { date: '2025-01-01', sales: 4000 },
    { date: '2025-01-02', sales: 3000 },
    { date: '2025-01-03', sales: 5000 },
    { date: '2025-01-04', sales: 2780 },
    { date: '2025-01-05', sales: 6890 },
    { date: '2025-01-06', sales: 4390 },
    { date: '2025-01-07', sales: 7490 },
  ],
  lowStockProducts: [
    { id: '1', name: 'Classic White T-Shirt', stock: 5, sku: 'TS-001' },
    { id: '2', name: 'Blue Jeans', stock: 3, sku: 'JN-002' },
    { id: '3', name: 'Summer Dress', stock: 2, sku: 'DR-003' },
  ],
  recentOrders: [
    { id: '1', orderNumber: 'ORD-001', customer: 'John Doe', total: 129.99, status: 'PROCESSING' },
    { id: '2', orderNumber: 'ORD-002', customer: 'Jane Smith', total: 89.99, status: 'SHIPPED' },
    { id: '3', orderNumber: 'ORD-003', customer: 'Bob Johnson', total: 199.99, status: 'DELIVERED' },
  ],
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your inventory, orders, and analytics</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b">
          {['overview', 'products', 'orders', 'returns', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize ${
                activeTab === tab
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                  <DollarSign className="text-green-600" size={32} />
                  <span className="text-sm text-green-600 font-semibold">+12.5%</span>
                </div>
                <h3 className="text-2xl font-bold mb-1">${mockData.stats.totalRevenue.toLocaleString()}</h3>
                <p className="text-gray-600 text-sm">Total Revenue</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                  <Package className="text-blue-600" size={32} />
                  <span className="text-sm text-blue-600 font-semibold">+8.2%</span>
                </div>
                <h3 className="text-2xl font-bold mb-1">{mockData.stats.totalOrders}</h3>
                <p className="text-gray-600 text-sm">Total Orders</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                  <TrendingUp className="text-purple-600" size={32} />
                  <span className="text-sm text-purple-600 font-semibold">Active</span>
                </div>
                <h3 className="text-2xl font-bold mb-1">{mockData.stats.totalProducts}</h3>
                <p className="text-gray-600 text-sm">Total Products</p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                  <AlertCircle className="text-red-600" size={32} />
                  <span className="text-sm text-red-600 font-semibold">Alert</span>
                </div>
                <h3 className="text-2xl font-bold mb-1">{mockData.stats.lowStockItems}</h3>
                <p className="text-gray-600 text-sm">Low Stock Items</p>
              </div>
            </div>

            {/* Sales Chart */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
              <h2 className="text-xl font-bold mb-4">Sales Overview</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockData.salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="sales" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Low Stock Alert */}
            <div className="bg-white p-6 rounded-lg shadow mb-8">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <AlertCircle className="mr-2 text-red-600" />
                Low Stock Alert
              </h2>
              <div className="space-y-4">
                {mockData.lowStockProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between border-b pb-4">
                    <div>
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-red-600 font-semibold">{product.stock} left</span>
                      <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
                        Restock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3">Order Number</th>
                      <th className="text-left py-3">Customer</th>
                      <th className="text-left py-3">Total</th>
                      <th className="text-left py-3">Status</th>
                      <th className="text-left py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockData.recentOrders.map((order) => (
                      <tr key={order.id} className="border-b">
                        <td className="py-3">{order.orderNumber}</td>
                        <td className="py-3">{order.customer}</td>
                        <td className="py-3">${order.total}</td>
                        <td className="py-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === 'DELIVERED' ? 'bg-green-100 text-green-600' :
                            order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-600' :
                            'bg-yellow-100 text-yellow-600'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <button className="text-primary-600 hover:text-primary-700 font-medium">
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Product Management</h2>
              <button className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 flex items-center space-x-2">
                <Plus size={20} />
                <span>Add Product</span>
              </button>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600">Product management interface would go here with add/edit/delete functionality.</p>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Order Management</h2>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600">Order management interface would go here with filtering and status updates.</p>
            </div>
          </div>
        )}

        {/* Returns Tab */}
        {activeTab === 'returns' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Returns & Refunds</h2>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600">Returns management interface with approve/reject functionality.</p>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">AI-Powered Analytics</h2>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600">Advanced analytics with AI insights for demand forecasting and trend analysis.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
