export default function HelpPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">Help Center</h1>
        
        <div className="max-w-3xl mx-auto">
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-serif mb-4">Frequently Asked Questions</h2>
              
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="font-semibold mb-2">How do I track my order?</h3>
                  <p className="text-gray-600">
                    You can track your order by visiting the Orders page in your account. 
                    A tracking number will be provided once your order ships.
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <h3 className="font-semibold mb-2">What is your return policy?</h3>
                  <p className="text-gray-600">
                    We offer a 30-day return policy on most items. Items must be unworn, 
                    unwashed, and in original condition with tags attached.
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <h3 className="font-semibold mb-2">Do you offer free shipping?</h3>
                  <p className="text-gray-600">
                    Yes! We offer free shipping on orders above $500 globally and on all orders within India.
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-4">
                  <h3 className="font-semibold mb-2">How can I contact customer service?</h3>
                  <p className="text-gray-600">
                    You can reach us via WhatsApp or Instagram (links in footer), or email us at support@shopvasudha.com
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-earth-water/30 p-6 rounded-lg">
              <h3 className="font-semibold mb-2">Still need help?</h3>
              <p className="text-gray-600 mb-4">
                Our customer service team is here to help you.
              </p>
              <a
                href="mailto:support@shopvasudha.com"
                className="inline-block bg-earth-water/300 hover:bg-earth-teal text-white px-6 py-2 rounded text-sm transition-colors"
              >
                Contact Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
