export const i18n = {
  defaultLocale: 'en',
  locales: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ja', 'zh', 'ar', 'hi', 'ru'],
  localeDetection: true,
} as const

export type Locale = (typeof i18n)['locales'][number]

export const currencies = {
  en: { code: 'USD', symbol: '$', name: 'US Dollar' },
  es: { code: 'EUR', symbol: '€', name: 'Euro' },
  fr: { code: 'EUR', symbol: '€', name: 'Euro' },
  de: { code: 'EUR', symbol: '€', name: 'Euro' },
  it: { code: 'EUR', symbol: '€', name: 'Euro' },
  pt: { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  ja: { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  zh: { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  ar: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  hi: { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  ru: { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
} as const

export const shippingZones = {
  US: { countries: ['US', 'CA', 'MX'], baseRate: 9.99, freeShippingThreshold: 50 },
  EU: { countries: ['FR', 'DE', 'IT', 'ES', 'PT', 'NL', 'BE', 'AT'], baseRate: 12.99, freeShippingThreshold: 75 },
  ASIA: { countries: ['JP', 'CN', 'KR', 'IN', 'SG', 'HK'], baseRate: 15.99, freeShippingThreshold: 100 },
  MENA: { countries: ['AE', 'SA', 'QA', 'KW', 'BH', 'OM'], baseRate: 14.99, freeShippingThreshold: 80 },
  LATAM: { countries: ['BR', 'AR', 'CL', 'CO', 'PE'], baseRate: 16.99, freeShippingThreshold: 90 },
  REST: { countries: [], baseRate: 19.99, freeShippingThreshold: 100 },
} as const
