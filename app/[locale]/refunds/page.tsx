export default function RefundsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">Refund Policy</h1>
        
        <div className="max-w-3xl mx-auto space-y-8 text-gray-700">
          <section>
            <h2 className="text-2xl font-serif mb-4">Our Refund Promise</h2>
            <p>
              We want you to be completely satisfied with your purchase. If you're not happy, 
              we'll make it right.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Return Window</h2>
            <p className="mb-4">
              You have <strong>30 days</strong> from the date of delivery to return most items.
            </p>
            <div className="bg-earth-water/30 p-4 rounded">
              <p className="text-sm">
                <strong>Note:</strong> Custom-made and personalized items cannot be returned unless defective.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Refund Process</h2>
            <ol className="list-decimal list-inside space-y-3">
              <li>Initiate a return request from your account dashboard</li>
              <li>Pack the item securely in original packaging with tags attached</li>
              <li>Ship it back using the provided return label</li>
              <li>Refund will be processed within 5-7 business days after we receive the item</li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Refund Method</h2>
            <p>
              Refunds will be issued to your original payment method. Please allow 5-10 business days 
              for the refund to appear in your account.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">Questions?</h2>
            <p>
              Contact our support team at{' '}
              <a href="mailto:returns@shopvasudha.com" className="text-earth-teal hover:text-earth-teal">
                returns@shopvasudha.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
