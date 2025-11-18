import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { Toaster } from 'react-hot-toast'
import AIChat from '@/components/ai/AIChat'
import { RegionProvider } from '@/components/RegionProvider'
import { cookies } from 'next/headers'
import { RegionCode } from '@/lib/regions'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Vasudhā - Global Ethnic Fashion, Sarees, Lehengas & More',
  description: 'Discover authentic ethnic fashion at Vasudhā. Shop traditional sarees, designer lehengas, kurtas, and contemporary Indo-Western wear worldwide. Free shipping on qualifying orders.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Get region from cookie (set by middleware)
  const cookieStore = cookies()
  const regionCookie = cookieStore.get('vasudha_region')
  const initialRegion = (regionCookie?.value as RegionCode) || 'india'
  
  return (
    <html lang="en">
      <body className={inter.className}>
        <RegionProvider initialRegion={initialRegion}>
          <Header />
          <main className="min-h-screen">
            {children}
          </main>
          <Footer />
          <AIChat />
          <Toaster position="top-right" />
        </RegionProvider>
      </body>
    </html>
  )
}
