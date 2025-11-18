import Link from 'next/link'
import { Facebook, Twitter, Instagram, Youtube, Mail } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-earth-slate text-white border-t-4 border-earth-peach">
      <div className="container mx-auto px-4 py-16">
        {/* Logo */}
        <div className="text-center mb-12">
          <Link href="/" className="inline-block">
            <div className="text-3xl font-serif tracking-wider">
              <span className="text-white">Vasudh</span>
              <span className="text-earth-peach">ā</span>
            </div>
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Get to Know Us */}
          <div>
            <h4 className="text-earth-peach font-semibold mb-4 text-sm uppercase tracking-wider">About</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="text-gray-300 hover:text-earth-water transition-colors">About Us</Link></li>
              <li><Link href="/careers" className="text-gray-300 hover:text-earth-water transition-colors">Careers</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-earth-peach font-semibold mb-4 text-sm uppercase tracking-wider">Help</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/account" className="text-gray-300 hover:text-earth-water transition-colors">Your Account</Link></li>
              <li><Link href="/orders" className="text-gray-300 hover:text-earth-water transition-colors">Your Orders</Link></li>
              <li><Link href="/returns" className="text-gray-300 hover:text-earth-water transition-colors">Returns</Link></li>
              <li><Link href="/help" className="text-gray-300 hover:text-earth-water transition-colors">Help</Link></li>
            </ul>
          </div>
          
          {/* Policies */}
          <div>
            <h4 className="text-earth-peach font-semibold mb-4 text-sm uppercase tracking-wider">Policies</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/shipping" className="text-gray-300 hover:text-earth-water transition-colors">Shipping</Link></li>
              <li><Link href="/refunds" className="text-gray-300 hover:text-earth-water transition-colors">Refunds</Link></li>
              <li><Link href="/terms" className="text-gray-300 hover:text-earth-water transition-colors">Terms</Link></li>
              <li><Link href="/privacy" className="text-gray-300 hover:text-earth-water transition-colors">Privacy</Link></li>
            </ul>
          </div>
          
          {/* Connect */}
          <div>
            <h4 className="text-earth-peach font-semibold mb-4 text-sm uppercase tracking-wider">Connect</h4>
            <div className="flex gap-4">
              <a href="https://api.whatsapp.com/send/?phone=919876543210&text&type=phone_number&app_absent=0" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-earth-water transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              </a>
              <a href="https://www.instagram.com/shopvasudha" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-earth-water transition-colors">
                <Instagram size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-earth-peach/30 pt-8 text-center">
          <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} Vasudhā. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
