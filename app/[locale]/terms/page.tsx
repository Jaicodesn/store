export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">Terms of Service</h1>
        
        <div className="max-w-3xl mx-auto space-y-6 text-gray-700">
          <p className="text-sm text-gray-500">Last updated: {new Date().toLocaleDateString()}</p>

          <section>
            <h2 className="text-2xl font-serif mb-4">1. Agreement to Terms</h2>
            <p>
              By accessing and using Vasudhā, you agree to be bound by these Terms of Service 
              and all applicable laws and regulations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">2. Use License</h2>
            <p>
              Permission is granted to temporarily use the materials on Vasudhā for personal, 
              non-commercial transitory viewing only.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">3. Product Information</h2>
            <p>
              We strive to display product colors and images as accurately as possible. However, 
              actual colors may vary slightly due to monitor settings and photography.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">4. Pricing</h2>
            <p>
              All prices are in USD and are subject to change without notice. We reserve the right 
              to modify or discontinue products at any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">5. Account Terms</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>You must be 18 years or older to create an account</li>
              <li>You are responsible for maintaining account security</li>
              <li>You must provide accurate and complete information</li>
              <li>You may not use the service for illegal purposes</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-serif mb-4">6. Contact</h2>
            <p>
              Questions about Terms of Service? Contact us at{' '}
              <a href="mailto:legal@shopvasudha.com" className="text-earth-teal hover:text-earth-teal">
                legal@shopvasudha.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
