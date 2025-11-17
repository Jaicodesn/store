export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">About TrendPad</h1>
        <div className="max-w-3xl mx-auto space-y-6 text-gray-700">
          <p className="text-lg">
            Welcome to TrendPad, your premier destination for trending fashion and lifestyle products.
          </p>
          <p>
            We specialize in both contemporary and traditional ethnic wear, bringing you the finest collection
            of sarees, lehengas, kurtas, and modern fashion pieces from around the world.
          </p>
          <h2 className="text-2xl font-serif mt-8 mb-4">Our Mission</h2>
          <p>
            To provide customers with high-quality, stylish clothing that celebrates both modern trends
            and timeless traditions, all while delivering exceptional service and value.
          </p>
          <h2 className="text-2xl font-serif mt-8 mb-4">Why Choose Us</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Curated collection of premium fashion</li>
            <li>Free shipping on orders above $500</li>
            <li>AI-powered shopping assistance</li>
            <li>Global delivery with easy returns</li>
            <li>Secure payment processing</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
