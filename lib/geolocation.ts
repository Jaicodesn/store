import { type Locale, currencies, shippingZones } from '@/i18n.config'

interface GeolocationData {
  country: string
  countryCode: string
  city: string
  region: string
  latitude: number
  longitude: number
  timezone: string
  currency: string
  locale: Locale
}

export async function detectUserLocation(ip?: string): Promise<GeolocationData> {
  try {
    // Use ipapi.co for geolocation (free tier: 1000 requests/day)
    const response = await fetch(`https://ipapi.co/${ip || ''}/json/`)
    const data = await response.json()

    const countryCode = data.country_code || 'US'
    const locale = mapCountryToLocale(countryCode)
    const currency = currencies[locale].code

    return {
      country: data.country_name || 'United States',
      countryCode,
      city: data.city || '',
      region: data.region || '',
      latitude: data.latitude || 0,
      longitude: data.longitude || 0,
      timezone: data.timezone || 'UTC',
      currency,
      locale,
    }
  } catch (error) {
    console.error('Geolocation error:', error)
    // Fallback to US
    return {
      country: 'United States',
      countryCode: 'US',
      city: '',
      region: '',
      latitude: 0,
      longitude: 0,
      timezone: 'UTC',
      currency: 'USD',
      locale: 'en',
    }
  }
}

function mapCountryToLocale(countryCode: string): Locale {
  const countryToLocale: Record<string, Locale> = {
    US: 'en', CA: 'en', GB: 'en', AU: 'en', NZ: 'en',
    ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es',
    FR: 'fr', BE: 'fr', CH: 'fr',
    DE: 'de', AT: 'de',
    IT: 'it',
    BR: 'pt', PT: 'pt',
    JP: 'ja',
    CN: 'zh', TW: 'zh', HK: 'zh',
    AE: 'ar', SA: 'ar', QA: 'ar', KW: 'ar',
    IN: 'hi',
    RU: 'ru',
  }
  return countryToLocale[countryCode] || 'en'
}

export function getShippingZone(countryCode: string) {
  for (const [zone, config] of Object.entries(shippingZones)) {
    if ((config.countries as readonly string[]).includes(countryCode)) {
      return { zone, ...config }
    }
  }
  return { zone: 'REST', ...shippingZones.REST }
}

export function calculateShippingCost(countryCode: string, orderTotal: number): number {
  const zone = getShippingZone(countryCode)
  return orderTotal >= zone.freeShippingThreshold ? 0 : zone.baseRate
}

export async function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number> {
  if (fromCurrency === toCurrency) return amount

  try {
    // Use exchangerate-api.com (free tier: 1500 requests/month)
    const response = await fetch(
      `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`
    )
    const data = await response.json()
    const rate = data.rates[toCurrency]
    return amount * rate
  } catch (error) {
    console.error('Currency conversion error:', error)
    return amount
  }
}
