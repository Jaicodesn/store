export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">Privacy Policy</h1>
        
        <div className="max-w-3xl mx-auto space-y-6 text-gray-700">
          <p className="text-sm text-gray-500">Last updated: {new Date().toLocaleDateString()}</p>

          <section>
            <h2 className="text-2xl font-serif mb-4">1. Information We Collect</h2>
            <p className="mb-3">We collect information you provide directly to us:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>Name, email address, phone number</li>
              <li>Shipping and billing addresses</li>
              <li>Payment information (processed securely via Stripe)</li>
              <li>Order history and preferences</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Process and fulfill your orders</li>
              <li>Send order confirmations and updates</li>
              <li>Provide customer support</li>
              <li>Improve our services and personalize your experience</li>
              <li>Send marketing communications (with your consent)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">3. Information Sharing</h2>
            <p>
              We do not sell your personal information. We may share your information with:
            </p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Service providers (shipping, payment processing)</li>
              <li>Legal authorities when required by law</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">4. Data Security</h2>
            <p>
              We implement appropriate security measures to protect your personal information. 
              All payment information is encrypted and processed securely.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">5. Your Rights</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Access your personal data</li>
              <li>Request data correction or deletion</li>
              <li>Opt-out of marketing communications</li>
              <li>Request a copy of your data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">6. Cookies</h2>
            <p>
              We use cookies to enhance your browsing experience and analyze site traffic. 
              You can control cookie settings through your browser.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">7. Contact Us</h2>
            <p>
              For privacy-related questions, contact us at{' '}
              <a href="mailto:privacy@shopvasudha.com" className="text-earth-teal hover:text-earth-teal">
                privacy@shopvasudha.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
