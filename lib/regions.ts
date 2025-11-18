/**
 * Multi-Region Configuration System
 * 
 * Defines region-specific settings including:
 * - Currency and formatting
 * - Tax systems (GST, Sales Tax, VAT)
 * - Warehouse locations
 * - Shipping zones
 * - Payment gateways
 * - Languages and localization
 */

export type RegionCode = 'india' | 'us' | 'eu';
export type CurrencyCode = 'INR' | 'USD' | 'EUR';
export type TaxSystem = 'GST' | 'SALES_TAX' | 'VAT';

export interface Warehouse {
  name: string;
  city: string;
  state?: string;
  country: string;
  latitude: number;
  longitude: number;
  processingDays: number;
  timezone: string;
}

export interface RegionConfig {
  code: RegionCode;
  name: string;
  currency: CurrencyCode;
  currencySymbol: string;
  taxSystem: TaxSystem;
  defaultLanguage: string;
  supportedLanguages: string[];
  warehouses: Warehouse[];
  freeShippingThreshold: number;
  paymentGateways: string[];
  countries: string[]; // ISO country codes that use this region
  defaultTaxRate: number; // Fallback tax rate
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

// ============================================
// REGION CONFIGURATIONS
// ============================================

export const REGIONS: Record<RegionCode, RegionConfig> = {
  india: {
    code: 'india',
    name: 'India',
    currency: 'INR',
    currencySymbol: '₹',
    taxSystem: 'GST',
    defaultLanguage: 'en-IN',
    supportedLanguages: ['en-IN', 'hi-IN', 'ta-IN', 'te-IN'],
    warehouses: [
      {
        name: 'Mumbai Warehouse',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'IN',
        latitude: 19.0760,
        longitude: 72.8777,
        processingDays: 1,
        timezone: 'Asia/Kolkata',
      },
      {
        name: 'Delhi Warehouse',
        city: 'New Delhi',
        state: 'Delhi',
        country: 'IN',
        latitude: 28.7041,
        longitude: 77.1025,
        processingDays: 1,
        timezone: 'Asia/Kolkata',
      },
      {
        name: 'Bangalore Warehouse',
        city: 'Bangalore',
        state: 'Karnataka',
        country: 'IN',
        latitude: 12.9716,
        longitude: 77.5946,
        processingDays: 1,
        timezone: 'Asia/Kolkata',
      },
    ],
    freeShippingThreshold: 500, // ₹500
    paymentGateways: ['razorpay', 'stripe', 'upi', 'cod'],
    countries: ['IN'],
    defaultTaxRate: 0.18, // 18% GST
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
  },

  us: {
    code: 'us',
    name: 'United States',
    currency: 'USD',
    currencySymbol: '$',
    taxSystem: 'SALES_TAX',
    defaultLanguage: 'en-US',
    supportedLanguages: ['en-US', 'es-US'],
    warehouses: [
      {
        name: 'New York Warehouse',
        city: 'New York',
        state: 'NY',
        country: 'US',
        latitude: 40.7128,
        longitude: -74.0060,
        processingDays: 1,
        timezone: 'America/New_York',
      },
      {
        name: 'Los Angeles Warehouse',
        city: 'Los Angeles',
        state: 'CA',
        country: 'US',
        latitude: 34.0522,
        longitude: -118.2437,
        processingDays: 1,
        timezone: 'America/Los_Angeles',
      },
      {
        name: 'Chicago Warehouse',
        city: 'Chicago',
        state: 'IL',
        country: 'US',
        latitude: 41.8781,
        longitude: -87.6298,
        processingDays: 1,
        timezone: 'America/Chicago',
      },
    ],
    freeShippingThreshold: 50, // $50
    paymentGateways: ['stripe', 'paypal'],
    countries: ['US', 'CA'], // US and Canada
    defaultTaxRate: 0.08, // 8% average sales tax
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
  },

  eu: {
    code: 'eu',
    name: 'Europe',
    currency: 'EUR',
    currencySymbol: '€',
    taxSystem: 'VAT',
    defaultLanguage: 'en-GB',
    supportedLanguages: ['en-GB', 'de-DE', 'fr-FR', 'es-ES', 'it-IT'],
    warehouses: [
      {
        name: 'London Warehouse',
        city: 'London',
        country: 'GB',
        latitude: 51.5074,
        longitude: -0.1278,
        processingDays: 1,
        timezone: 'Europe/London',
      },
      {
        name: 'Berlin Warehouse',
        city: 'Berlin',
        country: 'DE',
        latitude: 52.5200,
        longitude: 13.4050,
        processingDays: 1,
        timezone: 'Europe/Berlin',
      },
      {
        name: 'Paris Warehouse',
        city: 'Paris',
        country: 'FR',
        latitude: 48.8566,
        longitude: 2.3522,
        processingDays: 1,
        timezone: 'Europe/Paris',
      },
    ],
    freeShippingThreshold: 40, // €40
    paymentGateways: ['stripe', 'klarna'],
    countries: [
      'GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'SE', 'DK',
      'NO', 'FI', 'IE', 'PT', 'PL', 'CZ', 'GR', 'CH'
    ],
    defaultTaxRate: 0.20, // 20% VAT average
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get region configuration by code
 */
export function getRegion(code: RegionCode): RegionConfig {
  return REGIONS[code];
}

/**
 * Get region from country code (ISO 3166-1 alpha-2)
 */
export function getRegionFromCountry(countryCode: string): RegionCode {
  for (const [regionCode, config] of Object.entries(REGIONS)) {
    if (config.countries.includes(countryCode.toUpperCase())) {
      return regionCode as RegionCode;
    }
  }
  return 'india'; // Default fallback
}

/**
 * Get all available regions
 */
export function getAllRegions(): RegionConfig[] {
  return Object.values(REGIONS);
}

/**
 * Check if region code is valid
 */
export function isValidRegion(code: string): code is RegionCode {
  return code in REGIONS;
}

/**
 * Get region from locale string (e.g., 'en-US' -> 'us')
 */
export function getRegionFromLocale(locale: string): RegionCode {
  const localeLower = locale.toLowerCase();
  
  if (localeLower.includes('in')) return 'india';
  if (localeLower.includes('us') || localeLower.includes('ca')) return 'us';
  if (localeLower.includes('gb') || localeLower.includes('eu') || 
      localeLower.includes('de') || localeLower.includes('fr') ||
      localeLower.includes('es') || localeLower.includes('it')) return 'eu';
  
  return 'india'; // Default
}

/**
 * Format price for region
 */
export function formatPrice(amount: number, region: RegionCode): string {
  const config = REGIONS[region];
  
  const formatted = new Intl.NumberFormat(config.defaultLanguage, {
    style: 'currency',
    currency: config.currency,
    minimumFractionDigits: config.currency === 'INR' ? 0 : 2,
    maximumFractionDigits: config.currency === 'INR' ? 0 : 2,
  }).format(amount);
  
  return formatted;
}

/**
 * Format date for region
 */
export function formatDate(date: Date, region: RegionCode): string {
  const config = REGIONS[region];
  
  return new Intl.DateTimeFormat(config.defaultLanguage, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Get warehouse by name
 */
export function getWarehouse(region: RegionCode, warehouseName: string): Warehouse | undefined {
  return REGIONS[region].warehouses.find(w => w.name === warehouseName);
}

/**
 * Get default warehouse for region (first one)
 */
export function getDefaultWarehouse(region: RegionCode): Warehouse {
  return REGIONS[region].warehouses[0];
}

// ============================================
// REGION-SPECIFIC DATA
// ============================================

/**
 * Indian states for GST calculation
 */
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
] as const;

/**
 * US states with sales tax (state codes)
 */
export const US_STATES_WITH_TAX = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DC', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'NE', 'NV', 'NJ', 'NM', 'NY',
  'NC', 'ND', 'OH', 'OK', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX',
  'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
] as const;

/**
 * US states with no sales tax
 */
export const US_STATES_NO_TAX = ['OR', 'MT', 'NH', 'DE'] as const;

/**
 * EU countries with VAT
 */
export const EU_COUNTRIES_VAT = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB'
] as const;

/**
 * Get region display name for UI
 */
export function getRegionDisplayName(region: RegionCode): string {
  const names: Record<RegionCode, string> = {
    india: '🇮🇳 India',
    us: '🇺🇸 United States',
    eu: '🇪🇺 Europe',
  };
  return names[region];
}

/**
 * Get region from path (e.g., '/us/shop' -> 'us')
 */
export function getRegionFromPath(pathname: string): RegionCode | null {
  const match = pathname.match(/^\/(india|us|eu)\//);
  if (match && isValidRegion(match[1])) {
    return match[1] as RegionCode;
  }
  return null;
}

/**
 * Add region prefix to path
 */
export function addRegionToPath(pathname: string, region: RegionCode): string {
  // Remove any existing region prefix
  const cleanPath = pathname.replace(/^\/(india|us|eu)/, '');
  return `/${region}${cleanPath}`;
}
