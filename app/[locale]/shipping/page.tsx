export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">Shipping Information</h1>
        
        <div className="max-w-3xl mx-auto space-y-8 text-gray-700">
          <section>
            <h2 className="text-2xl font-serif mb-4">Shipping Policy</h2>
            <p>
              We are committed to delivering your orders promptly and safely to your doorstep.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Shipping Rates</h2>
            <div className="bg-gray-50 p-6 rounded-lg space-y-3">
              <div className="flex justify-between">
                <span className="font-medium">Orders above $500:</span>
                <span className="text-green-600 font-semibold">FREE (Global)</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">All orders within India:</span>
                <span className="text-green-600 font-semibold">FREE</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">International (under $500):</span>
                <span>$50</span>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Delivery Time</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>India: 3-5 business days</li>
              <li>USA, UK, Canada: 7-10 business days</li>
              <li>Rest of World: 10-15 business days</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Tracking</h2>
            <p>
              Once your order ships, you'll receive a tracking number via email. 
              You can track your package through your account dashboard.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
