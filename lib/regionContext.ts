/**
 * Region Context Utilities
 * 
 * Helper functions to get and set the current region from:
 * - Request headers (API routes)
 * - Cookies (persistence)
 * - Geo-location (detection)
 * - URL path (explicit)
 */

import { NextRequest, NextResponse } from 'next/server'
import { RegionCode, getRegionFromCountry, isValidRegion, getRegionFromPath } from './regions'

export const REGION_COOKIE_NAME = 'vasudha_region'
export const REGION_HEADER_NAME = 'x-vasudha-region'

/**
 * Get region from Next.js request
 * Priority: URL path > Cookie > Geo > Default (India)
 */
export function getRegionFromRequest(request: NextRequest): RegionCode {
  // 1. Check URL path (highest priority) - e.g., /us/shop
  const pathRegion = getRegionFromPath(request.nextUrl.pathname)
  if (pathRegion) {
    return pathRegion
  }

  // 2. Check custom header (set by middleware)
  const headerRegion = request.headers.get(REGION_HEADER_NAME)
  if (headerRegion && isValidRegion(headerRegion)) {
    return headerRegion as RegionCode
  }

  // 3. Check cookie (user preference)
  const cookieRegion = request.cookies.get(REGION_COOKIE_NAME)?.value
  if (cookieRegion && isValidRegion(cookieRegion)) {
    return cookieRegion as RegionCode
  }

  // 4. Check geo-location from Vercel/Cloudflare
  const country = request.geo?.country || request.headers.get('cf-ipcountry')
  if (country) {
    return getRegionFromCountry(country)
  }

  // 5. Default to India
  return 'india'
}

/**
 * Get region from API request (server-side)
 * For use in API route handlers
 */
export function getRegionFromApiRequest(request: Request): RegionCode {
  // Check custom header
  const headerRegion = request.headers.get(REGION_HEADER_NAME)
  if (headerRegion && isValidRegion(headerRegion)) {
    return headerRegion as RegionCode
  }

  // Parse cookie header manually
  const cookieHeader = request.headers.get('cookie')
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=')
      acc[key] = value
      return acc
    }, {} as Record<string, string>)

    const cookieRegion = cookies[REGION_COOKIE_NAME]
    if (cookieRegion && isValidRegion(cookieRegion)) {
      return cookieRegion as RegionCode
    }
  }

  // Default to India
  return 'india'
}

/**
 * Set region cookie in response
 */
export function setRegionCookie(response: NextResponse, region: RegionCode): NextResponse {
  response.cookies.set(REGION_COOKIE_NAME, region, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  return response
}

/**
 * Set region header in response
 */
export function setRegionHeader(response: NextResponse, region: RegionCode): NextResponse {
  response.headers.set(REGION_HEADER_NAME, region)
  return response
}

/**
 * Create response with region context
 */
export function createRegionResponse(
  response: NextResponse,
  region: RegionCode
): NextResponse {
  setRegionCookie(response, region)
  setRegionHeader(response, region)
  return response
}

/**
 * Get region from client-side (browser)
 * For use in React components
 */
export function getRegionFromBrowser(): RegionCode {
  // Check localStorage first
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(REGION_COOKIE_NAME)
    if (stored && isValidRegion(stored)) {
      return stored as RegionCode
    }

    // Check cookie
    const cookies = document.cookie.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=')
      acc[key] = value
      return acc
    }, {} as Record<string, string>)

    const cookieRegion = cookies[REGION_COOKIE_NAME]
    if (cookieRegion && isValidRegion(cookieRegion)) {
      return cookieRegion as RegionCode
    }

    // Check URL path
    const pathRegion = getRegionFromPath(window.location.pathname)
    if (pathRegion) {
      return pathRegion
    }
  }

  return 'india' // Default
}

/**
 * Set region in client-side storage
 */
export function setRegionInBrowser(region: RegionCode): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(REGION_COOKIE_NAME, region)
    
    // Set cookie
    document.cookie = `${REGION_COOKIE_NAME}=${region};path=/;max-age=${60 * 60 * 24 * 365};samesite=lax`
  }
}

/**
 * Detect region from browser language/timezone (fallback)
 */
export function detectRegionFromBrowser(): RegionCode {
  if (typeof window === 'undefined') return 'india'

  // Check timezone
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (timezone.includes('Asia/Kolkata') || timezone.includes('Asia/Calcutta')) {
    return 'india'
  }
  if (timezone.includes('America/')) {
    return 'us'
  }
  if (timezone.includes('Europe/')) {
    return 'eu'
  }

  // Check language
  const language = navigator.language.toLowerCase()
  if (language.includes('en-in') || language.includes('hi')) {
    return 'india'
  }
  if (language.includes('en-us') || language.includes('en-ca')) {
    return 'us'
  }
  if (language.includes('en-gb') || language.includes('de') || 
      language.includes('fr') || language.includes('es') || 
      language.includes('it')) {
    return 'eu'
  }

  return 'india' // Default
}
