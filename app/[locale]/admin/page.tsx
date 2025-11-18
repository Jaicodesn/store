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
  const [showProductForm, setShowProductForm] = useState(false)
  
  // Product form state
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    comparePrice: '',
    stock: '',
    description: '',
    colors: '',
    material: '',
    brand: '',
    length: '',
    width: '',
    weight: '',
    sizes: [] as string[]
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setProductForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSizeToggle = (size: string) => {
    setProductForm(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Product form submitted:', productForm)
    // Handle form submission
    alert('Product added successfully!')
    setShowProductForm(false)
    setProductForm({
      name: '',
      sku: '',
      category: '',
      price: '',
      comparePrice: '',
      stock: '',
      description: '',
      colors: '',
      material: '',
      brand: '',
      length: '',
      width: '',
      weight: '',
      sizes: []
    })
  }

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
              <button 
                onClick={() => setShowProductForm(true)}
                className="bg-earth-teal text-white px-6 py-3 rounded-lg hover:bg-rose-700 flex items-center space-x-2"
              >
                <Plus size={20} />
                <span>Add New Product</span>
              </button>
            </div>

            {showProductForm && (
              <div className="bg-white p-8 rounded-lg shadow-lg mb-8">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">Add New Product</h3>
                  <button 
                    onClick={() => setShowProductForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  {/* Product Images */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Product Images</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-rose-500 transition-colors cursor-pointer">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        id="product-images"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          console.log('Selected files:', files);
                          // Handle image upload
                        }}
                      />
                      <label htmlFor="product-images" className="cursor-pointer">
                        <div className="text-gray-600">
                          <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <p className="mt-2 text-sm">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG, WEBP up to 10MB
                          </p>
                        </div>
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Upload multiple images. First image will be the main product image.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Product Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Product Name *</label>
                      <input
                        type="text"
                        name="name"
                        value={productForm.name}
                        onChange={handleInputChange}
                        placeholder="e.g., Silk Saree with Golden Border"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        required
                      />
                    </div>

                    {/* SKU */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">SKU *</label>
                      <input
                        type="text"
                        name="sku"
                        value={productForm.sku}
                        onChange={handleInputChange}
                        placeholder="e.g., SLK-SR-001"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        required
                      />
                    </div>

                    {/* Category */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Category *</label>
                      <select 
                        name="category"
                        value={productForm.category}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        required
                      >
                        <option value="">Select Category</option>
                        <optgroup label="Women">
                          <option value="women-sarees">Sarees</option>
                          <option value="women-silk-sarees">Silk Sarees</option>
                          <option value="women-cotton-sarees">Cotton Sarees</option>
                          <option value="women-designer-sarees">Designer Sarees</option>
                          <option value="women-dresses">Dresses</option>
                          <option value="women-tops">Tops</option>
                          <option value="women-bottoms">Bottoms</option>
                          <option value="women-outerwear">Outerwear</option>
                          <option value="women-salwar-suits">Salwar Suits</option>
                          <option value="women-salwar-kameez">Salwar Kameez</option>
                          <option value="women-patiala-suits">Patiala Suits</option>
                          <option value="women-lehengas-ghagras">Lehengas & Ghagras</option>
                          <option value="women-kurtis-kurtas">Kurtis & Kurtas</option>
                          <option value="women-dupattas-stoles">Dupattas & Stoles</option>
                          <option value="women-ethnic-outerwear">Ethnic Outerwear</option>
                          <option value="women-jewelry-accessories">Jewelry & Accessories</option>
                        </optgroup>
                        <optgroup label="Men">
                          <option value="men-shirts">Shirts</option>
                          <option value="men-pants">Pants</option>
                          <option value="men-jackets">Jackets</option>
                          <option value="men-shoes">Shoes</option>
                          <option value="men-kurtas-sherwanis">Kurtas & Sherwanis</option>
                          <option value="men-pathani-suits">Pathani Suits</option>
                          <option value="men-nehru-jackets">Nehru Jackets</option>
                          <option value="men-dhotis-mundus">Dhotis & Mundus</option>
                          <option value="men-ethnic-pants">Ethnic Pants</option>
                          <option value="men-traditional-shirts">Traditional Shirts</option>
                          <option value="men-indo-western">Indo-Western</option>
                          <option value="men-accessories">Accessories</option>
                        </optgroup>
                        <optgroup label="Kids">
                          <option value="kids-boys">Boys</option>
                          <option value="kids-girls">Girls</option>
                          <option value="kids-baby">Baby</option>
                          <option value="kids-shoes">Shoes</option>
                          <option value="kids-boys-kurta-sets">Boys Kurta Sets</option>
                          <option value="kids-girls-lehengas">Girls Lehengas</option>
                          <option value="kids-ethnic-dresses">Ethnic Dresses</option>
                          <option value="kids-traditional-wear">Traditional Wear</option>
                          <option value="kids-festive-collections">Festive Collections</option>
                          <option value="kids-accessories">Accessories</option>
                        </optgroup>
                      </select>
                    </div>

                    {/* Price */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Price (₹) *</label>
                      <input
                        type="number"
                        name="price"
                        value={productForm.price}
                        onChange={handleInputChange}
                        placeholder="5999"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        required
                      />
                    </div>

                    {/* Compare Price */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Compare at Price (₹)</label>
                      <input
                        type="number"
                        name="comparePrice"
                        value={productForm.comparePrice}
                        onChange={handleInputChange}
                        placeholder="8999"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">Original price to show discount</p>
                    </div>

                    {/* Stock */}
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Stock Quantity *</label>
                      <input
                        type="number"
                        name="stock"
                        value={productForm.stock}
                        onChange={handleInputChange}
                        placeholder="100"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Description *</label>
                    <textarea
                      name="description"
                      value={productForm.description}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Describe the product, its features, materials, and what makes it special..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                      required
                    ></textarea>
                  </div>

                  {/* Sizes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-3">Available Sizes</label>
                    <div className="flex flex-wrap gap-3">
                      {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((size) => (
                        <label key={size} className="flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={productForm.sizes.includes(size)}
                            onChange={() => handleSizeToggle(size)}
                            className="mr-2 w-4 h-4 text-earth-teal border-gray-300 rounded focus:ring-earth-teal" 
                          />
                          <span className="text-sm font-medium text-gray-700">{size}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Colors */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">Available Colors</label>
                    <input
                      type="text"
                      name="colors"
                      value={productForm.colors}
                      onChange={handleInputChange}
                      placeholder="e.g., Red, Blue, Green"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                    />
                  </div>

                  {/* Material */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Material</label>
                      <input
                        type="text"
                        name="material"
                        value={productForm.material}
                        onChange={handleInputChange}
                        placeholder="e.g., Pure Silk"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">Brand</label>
                      <input
                        type="text"
                        name="brand"
                        value={productForm.brand}
                        onChange={handleInputChange}
                        placeholder="e.g., Vasudha Collection"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Measurements - for Sarees, Towels, Fabrics, etc. */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-3">
                      Measurements <span className="text-gray-500 font-normal">(Optional - for Sarees, Towels, Fabrics)</span>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Length (meters)</label>
                        <input
                          type="number"
                          name="length"
                          value={productForm.length}
                          onChange={handleInputChange}
                          step="0.1"
                          placeholder="e.g., 5.5"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Width (meters)</label>
                        <input
                          type="number"
                          name="width"
                          value={productForm.width}
                          onChange={handleInputChange}
                          step="0.01"
                          placeholder="e.g., 1.2"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Weight (grams)</label>
                        <input
                          type="number"
                          name="weight"
                          value={productForm.weight}
                          onChange={handleInputChange}
                          placeholder="e.g., 600"
                          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-earth-teal focus:border-transparent"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Add measurements for items like sarees (typically 5.5m × 1.2m), towels, fabrics, or dupattas
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-4 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-earth-teal text-white rounded-lg hover:bg-rose-700"
                    >
                      Add Product
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Product List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Image</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Product</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">SKU</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Category</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Price</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Stock</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="py-3 px-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-rose-300 to-pink-300 rounded"></div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium">Silk Saree</div>
                        <div className="text-sm text-gray-500">Traditional wear</div>
                      </td>
                      <td className="py-3 px-4 text-sm">SR-001</td>
                      <td className="py-3 px-4 text-sm">Women - Sarees</td>
                      <td className="py-3 px-4 font-semibold">₹8,999</td>
                      <td className="py-3 px-4">
                        <span className="text-green-600 font-medium">45</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-600">
                          Active
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button className="text-earth-teal hover:text-earth-slate text-sm font-medium mr-3">Edit</button>
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium">Delete</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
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
