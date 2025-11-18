/**
 * Distance-Based Shipping Calculator (Multi-Region)
 * Calculates shipping cost based on distance from warehouse to customer
 * Supports India, US, and EU regions
 */

import { RegionCode, getRegion, Warehouse } from './regions'

// Warehouse/Store locations (can be multiple)
export interface WarehouseLocation {
  id: string
  name: string
  city: string
  state: string
  country: string
  latitude: number
  longitude: number
}

/**
 * Get warehouses for a region
 */
export function getWarehousesForRegion(region: RegionCode): WarehouseLocation[] {
  const regionConfig = getRegion(region)
  
  return regionConfig.warehouses.map((warehouse, index) => ({
    id: `${region}-${index}`,
    name: warehouse.name,
    city: warehouse.city,
    state: warehouse.state || '',
    country: warehouse.country,
    latitude: warehouse.latitude,
    longitude: warehouse.longitude,
  }))
}

// Backward compatibility
export const DEFAULT_WAREHOUSES: WarehouseLocation[] = getWarehousesForRegion('india')

export interface CustomerLocation {
  city: string
  state: string
  zipCode: string
  country?: string
  latitude?: number
  longitude?: number
}

export interface ShippingCalculation {
  cost: number
  estimatedDays: number
  distance: number // in kilometers or miles
  nearestWarehouse: WarehouseLocation
  method: 'standard' | 'express'
  isFreeShipping: boolean
  region: RegionCode
  currencySymbol: string
}

// Shipping rate configuration by region
interface ShippingConfig {
  BASE_RATE: number
  RATE_PER_KM: {
    LOCAL: number
    REGIONAL: number
    NATIONAL: number
  }
  DISTANCE_ZONES: {
    LOCAL: number
    REGIONAL: number
  }
  FREE_SHIPPING_THRESHOLD: number
  DELIVERY_DAYS: {
    LOCAL: { min: number; max: number }
    REGIONAL: { min: number; max: number }
    NATIONAL: { min: number; max: number }
  }
  EXPRESS_MULTIPLIER: number
  EXPRESS_SPEED_REDUCTION: number
}

const SHIPPING_CONFIGS: Record<RegionCode, ShippingConfig> = {
  india: {
    BASE_RATE: 30, // ₹30
    RATE_PER_KM: {
      LOCAL: 0.5,      // < 100 km
      REGIONAL: 1.0,   // 100-500 km
      NATIONAL: 1.5,   // > 500 km
    },
    DISTANCE_ZONES: {
      LOCAL: 100,      // 100 km
      REGIONAL: 500,   // 500 km
    },
    FREE_SHIPPING_THRESHOLD: 500, // ₹500
    DELIVERY_DAYS: {
      LOCAL: { min: 1, max: 2 },
      REGIONAL: { min: 2, max: 4 },
      NATIONAL: { min: 4, max: 7 },
    },
    EXPRESS_MULTIPLIER: 2.0,
    EXPRESS_SPEED_REDUCTION: 0.5,
  },
  
  us: {
    BASE_RATE: 5, // $5
    RATE_PER_KM: {
      LOCAL: 0.08,     // < 100 miles
      REGIONAL: 0.12,  // 100-500 miles
      NATIONAL: 0.15,  // > 500 miles
    },
    DISTANCE_ZONES: {
      LOCAL: 160,      // ~100 miles in km
      REGIONAL: 800,   // ~500 miles in km
    },
    FREE_SHIPPING_THRESHOLD: 50, // $50
    DELIVERY_DAYS: {
      LOCAL: { min: 1, max: 3 },
      REGIONAL: { min: 3, max: 5 },
      NATIONAL: { min: 5, max: 10 },
    },
    EXPRESS_MULTIPLIER: 1.8,
    EXPRESS_SPEED_REDUCTION: 0.5,
  },
  
  eu: {
    BASE_RATE: 4, // €4
    RATE_PER_KM: {
      LOCAL: 0.07,     // < 100 km
      REGIONAL: 0.10,  // 100-500 km
      NATIONAL: 0.13,  // > 500 km
    },
    DISTANCE_ZONES: {
      LOCAL: 100,      // 100 km
      REGIONAL: 500,   // 500 km
    },
    FREE_SHIPPING_THRESHOLD: 40, // €40
    DELIVERY_DAYS: {
      LOCAL: { min: 1, max: 3 },
      REGIONAL: { min: 3, max: 5 },
      NATIONAL: { min: 5, max: 10 },
    },
    EXPRESS_MULTIPLIER: 1.8,
    EXPRESS_SPEED_REDUCTION: 0.5,
  },
}

/**
 * Get shipping config for region
 */
export function getShippingConfig(region: RegionCode): ShippingConfig {
  return SHIPPING_CONFIGS[region]
}

// Backward compatibility
const SHIPPING_CONFIG = SHIPPING_CONFIGS.india

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c)
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Find nearest warehouse to customer location
 */
export function findNearestWarehouse(
  customerLat: number,
  customerLon: number,
  warehouses: WarehouseLocation[] = DEFAULT_WAREHOUSES
): { warehouse: WarehouseLocation; distance: number } {
  let nearest = warehouses[0]
  let minDistance = calculateDistance(
    customerLat,
    customerLon,
    warehouses[0].latitude,
    warehouses[0].longitude
  )
  
  for (let i = 1; i < warehouses.length; i++) {
    const distance = calculateDistance(
      customerLat,
      customerLon,
      warehouses[i].latitude,
      warehouses[i].longitude
    )
    
    if (distance < minDistance) {
      minDistance = distance
      nearest = warehouses[i]
    }
  }
  
  return { warehouse: nearest, distance: minDistance }
}

/**
 * Calculate shipping cost based on distance (region-aware)
 */
export function calculateShippingCostWithConfig(
  distance: number,
  orderTotal: number,
  method: 'standard' | 'express' = 'standard',
  config: ShippingConfig
): number {
  // Free shipping if order total exceeds threshold
  if (orderTotal >= config.FREE_SHIPPING_THRESHOLD) {
    return 0
  }
  
  let cost = config.BASE_RATE
  
  // Determine zone and rate per km
  let ratePerKm: number
  if (distance < config.DISTANCE_ZONES.LOCAL) {
    ratePerKm = config.RATE_PER_KM.LOCAL
  } else if (distance < config.DISTANCE_ZONES.REGIONAL) {
    ratePerKm = config.RATE_PER_KM.REGIONAL
  } else {
    ratePerKm = config.RATE_PER_KM.NATIONAL
  }
  
  // Add distance-based cost
  cost += Math.round(distance * ratePerKm * 100) / 100 // Round to 2 decimals
  
  // Apply express multiplier if needed
  if (method === 'express') {
    cost = Math.round(cost * config.EXPRESS_MULTIPLIER * 100) / 100
  }
  
  return cost
}

/**
 * Calculate shipping cost based on distance (backward compatible - uses India config)
 */
export function calculateShippingCost(
  distance: number,
  orderTotal: number,
  method: 'standard' | 'express' = 'standard'
): number {
  return calculateShippingCostWithConfig(distance, orderTotal, method, SHIPPING_CONFIG)
}

/**
 * Estimate delivery days based on distance (region-aware)
 */
export function estimateDeliveryDaysWithConfig(
  distance: number,
  method: 'standard' | 'express' = 'standard',
  config: ShippingConfig
): number {
  let days: { min: number; max: number }
  
  if (distance < config.DISTANCE_ZONES.LOCAL) {
    days = config.DELIVERY_DAYS.LOCAL
  } else if (distance < config.DISTANCE_ZONES.REGIONAL) {
    days = config.DELIVERY_DAYS.REGIONAL
  } else {
    days = config.DELIVERY_DAYS.NATIONAL
  }
  
  const avgDays = (days.min + days.max) / 2
  
  if (method === 'express') {
    return Math.ceil(avgDays * config.EXPRESS_SPEED_REDUCTION)
  }
  
  return Math.ceil(avgDays)
}

/**
 * Estimate delivery days based on distance (backward compatible - uses India config)
 */
export function estimateDeliveryDays(
  distance: number,
  method: 'standard' | 'express' = 'standard'
): number {
  return estimateDeliveryDaysWithConfig(distance, method, SHIPPING_CONFIG)
}

/**
 * Get coordinates from Indian city/state using approximate data
 * For production, use Google Geocoding API or similar service
 */
export async function getCoordinatesFromAddress(
  city: string,
  state: string,
  zipCode: string
): Promise<{ latitude: number; longitude: number } | null> {
  // For production, use actual geocoding API
  // This is a simplified version using major cities
  const knownLocations = INDIAN_CITY_COORDINATES[city.toLowerCase()] ||
                        INDIAN_CITY_COORDINATES[state.toLowerCase()]
  
  if (knownLocations) {
    return knownLocations
  }
  
  // Fallback: try using ZIP code pattern
  // Indian ZIP codes have regional patterns
  const zipPrefix = zipCode.substring(0, 2)
  const stateFromZip = getStateFromZipPrefix(zipPrefix)
  
  if (stateFromZip && INDIAN_CITY_COORDINATES[stateFromZip]) {
    return INDIAN_CITY_COORDINATES[stateFromZip]
  }
  
  return null
}

/**
 * Calculate complete shipping details
 */
export async function calculateShipping(
  region: RegionCode,
  customerLocation: CustomerLocation,
  orderTotal: number,
  method: 'standard' | 'express' = 'standard'
): Promise<ShippingCalculation> {
  const regionConfig = getRegion(region)
  const warehouses = getWarehousesForRegion(region)
  
  // Get customer coordinates
  let customerLat: number
  let customerLon: number
  
  if (customerLocation.latitude && customerLocation.longitude) {
    customerLat = customerLocation.latitude
    customerLon = customerLocation.longitude
  } else {
    const coords = await getCoordinatesFromAddress(
      customerLocation.city,
      customerLocation.state,
      customerLocation.zipCode
    )
    
    if (!coords) {
      // Fallback to approximate state location
      const stateCoords = INDIAN_CITY_COORDINATES[customerLocation.state.toLowerCase()]
      if (!stateCoords) {
        throw new Error('Unable to determine location coordinates')
      }
      customerLat = stateCoords.latitude
      customerLon = stateCoords.longitude
    } else {
      customerLat = coords.latitude
      customerLon = coords.longitude
    }
  }
  
  // Find nearest warehouse
  const { warehouse, distance } = findNearestWarehouse(customerLat, customerLon, warehouses)
  
  // Calculate shipping cost
  const config = getShippingConfig(region)
  const cost = calculateShippingCostWithConfig(distance, orderTotal, method, config)
  
  // Estimate delivery days
  const estimatedDays = estimateDeliveryDaysWithConfig(distance, method, config)
  
  return {
    cost,
    estimatedDays,
    distance,
    nearestWarehouse: warehouse,
    method,
    isFreeShipping: cost === 0,
    region,
    currencySymbol: regionConfig.currencySymbol
  }
}

// Approximate coordinates for major Indian cities and states
const INDIAN_CITY_COORDINATES: Record<string, { latitude: number; longitude: number }> = {
  // Major Cities
  'mumbai': { latitude: 19.0760, longitude: 72.8777 },
  'delhi': { latitude: 28.7041, longitude: 77.1025 },
  'bangalore': { latitude: 12.9716, longitude: 77.5946 },
  'bengaluru': { latitude: 12.9716, longitude: 77.5946 },
  'hyderabad': { latitude: 17.3850, longitude: 78.4867 },
  'chennai': { latitude: 13.0827, longitude: 80.2707 },
  'kolkata': { latitude: 22.5726, longitude: 88.3639 },
  'pune': { latitude: 18.5204, longitude: 73.8567 },
  'ahmedabad': { latitude: 23.0225, longitude: 72.5714 },
  'jaipur': { latitude: 26.9124, longitude: 75.7873 },
  'surat': { latitude: 21.1702, longitude: 72.8311 },
  'lucknow': { latitude: 26.8467, longitude: 80.9462 },
  'kanpur': { latitude: 26.4499, longitude: 80.3319 },
  'nagpur': { latitude: 21.1458, longitude: 79.0882 },
  'indore': { latitude: 22.7196, longitude: 75.8577 },
  'thane': { latitude: 19.2183, longitude: 72.9781 },
  'bhopal': { latitude: 23.2599, longitude: 77.4126 },
  'visakhapatnam': { latitude: 17.6868, longitude: 83.2185 },
  'patna': { latitude: 25.5941, longitude: 85.1376 },
  'vadodara': { latitude: 22.3072, longitude: 73.1812 },
  
  // States (approximate center)
  'maharashtra': { latitude: 19.7515, longitude: 75.7139 },
  'karnataka': { latitude: 15.3173, longitude: 75.7139 },
  'tamil nadu': { latitude: 11.1271, longitude: 78.6569 },
  'telangana': { latitude: 18.1124, longitude: 79.0193 },
  'andhra pradesh': { latitude: 15.9129, longitude: 79.7400 },
  'kerala': { latitude: 10.8505, longitude: 76.2711 },
  'gujarat': { latitude: 22.2587, longitude: 71.1924 },
  'rajasthan': { latitude: 27.0238, longitude: 74.2179 },
  'madhya pradesh': { latitude: 22.9734, longitude: 78.6569 },
  'uttar pradesh': { latitude: 26.8467, longitude: 80.9462 },
  'west bengal': { latitude: 22.9868, longitude: 87.8550 },
  'bihar': { latitude: 25.0961, longitude: 85.3131 },
  'odisha': { latitude: 20.9517, longitude: 85.0985 },
  'punjab': { latitude: 31.1471, longitude: 75.3412 },
  'haryana': { latitude: 29.0588, longitude: 76.0856 },
  'chhattisgarh': { latitude: 21.2787, longitude: 81.8661 },
  'jharkhand': { latitude: 23.6102, longitude: 85.2799 },
  'assam': { latitude: 26.2006, longitude: 92.9376 },
  'uttarakhand': { latitude: 30.0668, longitude: 79.0193 },
  'himachal pradesh': { latitude: 31.1048, longitude: 77.1734 },
  'goa': { latitude: 15.2993, longitude: 74.1240 },
}

// Map ZIP code prefix to state (first 2 digits)
function getStateFromZipPrefix(prefix: string): string {
  const zipToState: Record<string, string> = {
    '11': 'delhi', '12': 'haryana', '13': 'punjab',
    '14': 'punjab', '15': 'haryana', '16': 'punjab',
    '17': 'himachal pradesh', '18': 'himachal pradesh',
    '19': 'jammu and kashmir',
    '20': 'uttar pradesh', '21': 'uttar pradesh',
    '22': 'uttar pradesh', '23': 'uttar pradesh',
    '24': 'uttar pradesh', '25': 'uttar pradesh',
    '26': 'uttar pradesh', '27': 'uttar pradesh',
    '28': 'uttar pradesh',
    '30': 'rajasthan', '31': 'rajasthan', '32': 'rajasthan',
    '33': 'rajasthan', '34': 'rajasthan',
    '36': 'gujarat', '37': 'gujarat', '38': 'gujarat',
    '39': 'gujarat',
    '40': 'maharashtra', '41': 'maharashtra', '42': 'maharashtra',
    '43': 'maharashtra', '44': 'maharashtra',
    '45': 'madhya pradesh', '46': 'madhya pradesh',
    '47': 'madhya pradesh', '48': 'madhya pradesh',
    '49': 'chhattisgarh',
    '50': 'andhra pradesh', '51': 'andhra pradesh',
    '52': 'andhra pradesh', '53': 'andhra pradesh',
    '56': 'karnataka', '57': 'karnataka', '58': 'karnataka',
    '59': 'karnataka',
    '60': 'tamil nadu', '61': 'tamil nadu', '62': 'tamil nadu',
    '63': 'tamil nadu', '64': 'tamil nadu',
    '67': 'kerala', '68': 'kerala', '69': 'kerala',
    '70': 'west bengal', '71': 'west bengal', '72': 'west bengal',
    '73': 'west bengal', '74': 'west bengal',
    '75': 'odisha', '76': 'odisha', '77': 'odisha',
    '78': 'assam', '79': 'assam',
    '80': 'bihar', '81': 'bihar', '82': 'bihar',
    '83': 'bihar', '84': 'bihar', '85': 'bihar',
  }
  return zipToState[prefix] || ''
}
