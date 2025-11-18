import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { i18n } from './i18n.config'
import { getRegionFromRequest, createRegionResponse, REGION_HEADER_NAME } from './lib/regionContext'
import { getRegionFromCountry, RegionCode } from './lib/regions'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Health check endpoints - no middleware processing
  if (pathname === '/api/health' || pathname === '/api/ready') {
    return NextResponse.next()
  }

  // Detect region from request
  const detectedRegion = detectRegion(request)

  // For API routes, just add region header
  if (pathname.startsWith('/api/')) {
    const response = NextResponse.next()
    response.headers.set(REGION_HEADER_NAME, detectedRegion)
    return response
  }

  // Check if pathname has locale
  const pathnameHasLocale = i18n.locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) {
    // Add region header to response
    const response = NextResponse.next()
    response.headers.set(REGION_HEADER_NAME, detectedRegion)
    return createRegionResponse(response, detectedRegion)
  }

  // Detect locale from Accept-Language header or cookies
  const locale = getLocale(request)
  
  // Store user's detected location and currency
  const response = NextResponse.redirect(
    new URL(`/${locale}${pathname}${request.nextUrl.search}`, request.url)
  )

  // Set locale cookie for 1 year
  response.cookies.set('NEXT_LOCALE', locale, { maxAge: 31536000 })

  // Set region cookie and header
  return createRegionResponse(response, detectedRegion)
}

function detectRegion(request: NextRequest): RegionCode {
  // 1. Check if region is in cookie (user preference)
  const regionCookie = request.cookies.get('vasudha_region')?.value
  if (regionCookie && ['india', 'us', 'eu'].includes(regionCookie)) {
    return regionCookie as RegionCode
  }

  // 2. Detect from geo-location (Vercel provides geo data)
  const country = request.geo?.country || request.headers.get('cf-ipcountry')
  if (country) {
    return getRegionFromCountry(country)
  }

  // 3. Detect from Accept-Language header as fallback
  const acceptLanguage = request.headers.get('accept-language')
  if (acceptLanguage) {
    const lang = acceptLanguage.split(',')[0]?.toLowerCase() || ''
    if (lang.includes('en-in') || lang.includes('hi')) return 'india'
    if (lang.includes('en-us') || lang.includes('en-ca')) return 'us'
    if (lang.includes('en-gb') || lang.includes('de') || lang.includes('fr') || 
        lang.includes('es') || lang.includes('it')) return 'eu'
  }

  // 4. Default to India
  return 'india'
}

function getLocale(request: NextRequest): string {
  // 1. Check cookie
  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value
  if (localeCookie && i18n.locales.includes(localeCookie as any)) {
    return localeCookie
  }

  // 2. Check Accept-Language header
  const acceptLanguage = request.headers.get('accept-language')
  if (acceptLanguage) {
    const languages = acceptLanguage.split(',').map(lang => {
      const [code] = lang.trim().split(';')
      return code.split('-')[0]
    })

    for (const lang of languages) {
      if (i18n.locales.includes(lang as any)) {
        return lang
      }
    }
  }

  // 3. Default
  return i18n.defaultLocale
}

export const config = {
  matcher: [
    // Skip all internal paths (_next, api, static files)
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|monitoring).*)',
  ],
}
