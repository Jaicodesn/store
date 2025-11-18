export default function CareersPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif text-center mb-8">Careers at Vasudhā</h1>
        <div className="max-w-3xl mx-auto space-y-6 text-gray-700">
          <p className="text-lg text-center mb-12">
            Join our team and help shape the future of fashion e-commerce
          </p>
          
          <div className="bg-earth-water/30 p-8 rounded-lg mb-8">
            <h2 className="text-2xl font-serif mb-4">Why Work With Us</h2>
            <ul className="space-y-3">
              <li>✨ Innovative AI-powered platform</li>
              <li>🌍 Global team and remote-friendly culture</li>
              <li>📈 Growth opportunities and learning</li>
              <li>💰 Competitive compensation</li>
              <li>🎯 Make an impact in fashion tech</li>
            </ul>
          </div>

          <h2 className="text-2xl font-serif mb-4">Open Positions</h2>
          <p className="text-gray-600 mb-8">
            We're always looking for talented individuals. Send your resume to{' '}
            <a href="mailto:careers@shopvasudha.com" className="text-earth-teal hover:text-earth-teal">
              careers@shopvasudha.com
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
