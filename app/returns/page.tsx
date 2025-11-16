'use client'

import { useState } from 'react'
import { Package, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

const mockOrder = {
  id: 'ORD-12345',
  orderNumber: 'ORD-12345',
  date: '2025-01-15',
  status: 'DELIVERED',
  items: [
    {
      id: '1',
      name: 'Premium Cotton T-Shirt',
      price: 49.99,
      quantity: 2,
      size: 'M',
      color: 'Black',
    },
  ],
  total: 109.98,
}

export default function ReturnsPage() {
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [reason, setReason] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedItems.length === 0) {
      toast.error('Please select at least one item to return')
      return
    }

    if (!reason || !description) {
      toast.error('Please provide reason and description')
      return
    }

    // Submit return request
    toast.success('Return request submitted successfully!')
  }

  const toggleItem = (itemId: string) => {
    setSelectedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Returns & Refunds</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Return Form */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-bold mb-4">Return Policy</h2>
            <ul className="space-y-2 text-gray-600">
              <li>• Returns accepted within 30 days of delivery</li>
              <li>• Items must be unworn with original tags</li>
              <li>• Refund processed within 5-7 business days</li>
              <li>• Free return shipping for defective items</li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Create Return Request</h2>

            {/* Order Info */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Order Number</label>
              <div className="flex items-center space-x-2 text-gray-600">
                <Package size={18} />
                <span>{mockOrder.orderNumber}</span>
              </div>
            </div>

            {/* Select Items */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Select Items to Return</label>
              <div className="space-y-3">
                {mockOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedItems.includes(item.id)
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    onClick={() => toggleItem(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-sm text-gray-600">
                          Size: {item.size} | Color: {item.color} | Qty: {item.quantity}
                        </p>
                      </div>
                      <span className="font-bold">${item.price * item.quantity}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reason */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Reason for Return</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Select a reason</option>
                <option value="wrong_size">Wrong Size</option>
                <option value="wrong_item">Wrong Item Received</option>
                <option value="defective">Defective/Damaged</option>
                <option value="not_as_described">Not as Described</option>
                <option value="changed_mind">Changed My Mind</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Description */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Please provide additional details about your return..."
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700"
            >
              Submit Return Request
            </button>
          </form>
        </div>

        {/* Info Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h3 className="font-bold mb-4 flex items-center">
              <FileText className="mr-2" size={20} />
              Return Timeline
            </h3>
            <ol className="space-y-4 text-sm">
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs mr-3">
                  1
                </span>
                <div>
                  <p className="font-semibold">Submit Request</p>
                  <p className="text-gray-600">Complete the return form</p>
                </div>
              </li>
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs mr-3">
                  2
                </span>
                <div>
                  <p className="font-semibold">Review (1-2 days)</p>
                  <p className="text-gray-600">We'll review your request</p>
                </div>
              </li>
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs mr-3">
                  3
                </span>
                <div>
                  <p className="font-semibold">Ship Item</p>
                  <p className="text-gray-600">Use provided label</p>
                </div>
              </li>
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs mr-3">
                  4
                </span>
                <div>
                  <p className="font-semibold">Refund (5-7 days)</p>
                  <p className="text-gray-600">After we receive item</p>
                </div>
              </li>
            </ol>
          </div>

          <div className="bg-primary-50 p-6 rounded-lg">
            <h3 className="font-bold mb-2">Need Help?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Our AI assistant can answer questions about returns and refunds.
            </p>
            <button className="text-primary-600 hover:text-primary-700 font-semibold text-sm">
              Chat with AI Support →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
