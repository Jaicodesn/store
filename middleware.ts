import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { i18n } from './i18n.config'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Health check endpoints - no middleware processing
  if (pathname === '/api/health' || pathname === '/api/ready') {
    return NextResponse.next()
  }

  // Check if pathname has locale
  const pathnameHasLocale = i18n.locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return NextResponse.next()

  // Detect locale from Accept-Language header or cookies
  const locale = getLocale(request)
  
  // Store user's detected location and currency
  const response = NextResponse.redirect(
    new URL(`/${locale}${pathname}${request.nextUrl.search}`, request.url)
  )

  // Set locale cookie for 1 year
  response.cookies.set('NEXT_LOCALE', locale, { maxAge: 31536000 })

  return response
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
