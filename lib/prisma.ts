import { PrismaClient } from '@prisma/client'
import { RegionCode } from './regions'

// Global storage for region-specific Prisma clients
const globalForPrisma = global as unknown as {
  prisma: {
    india: PrismaClient
    us: PrismaClient
    eu: PrismaClient
  }
}

// Database URLs for each region (from environment variables)
const DATABASE_URLS: Record<RegionCode, string> = {
  india: process.env.DATABASE_URL_INDIA || process.env.DATABASE_URL || '',
  us: process.env.DATABASE_URL_US || process.env.DATABASE_URL || '',
  eu: process.env.DATABASE_URL_EU || process.env.DATABASE_URL || '',
}

/**
 * Create or get cached Prisma client for a specific region
 */
function getOrCreatePrismaClient(region: RegionCode): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = {
      india: null as any,
      us: null as any,
      eu: null as any,
    }
  }

  if (!globalForPrisma.prisma[region]) {
    const databaseUrl = DATABASE_URLS[region]

    if (!databaseUrl) {
      throw new Error(
        `Database URL not configured for region: ${region}. ` +
        `Please set DATABASE_URL_${region.toUpperCase()} environment variable.`
      )
    }

    globalForPrisma.prisma[region] = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    })
  }

  return globalForPrisma.prisma[region]
}

/**
 * Get Prisma client for a specific region
 * 
 * @param region - The region code ('india', 'us', 'eu')
 * @returns Prisma client connected to the region's database
 * 
 * @example
 * const prisma = getPrismaClient('india')
 * const products = await prisma.product.findMany()
 */
export function getPrismaClient(region: RegionCode): PrismaClient {
  return getOrCreatePrismaClient(region)
}

/**
 * Default Prisma client (India region)
 * Used for backward compatibility and non-region-specific operations
 */
export const prisma = getPrismaClient('india')

/**
 * Region-specific Prisma clients
 * For explicit region access in code
 */
export const prismaIndia = getPrismaClient('india')
export const prismaUS = getPrismaClient('us')
export const prismaEU = getPrismaClient('eu')

/**
 * Disconnect all Prisma clients (useful for cleanup in tests)
 */
export async function disconnectAllPrismaClients() {
  const clients = [
    globalForPrisma.prisma?.india,
    globalForPrisma.prisma?.us,
    globalForPrisma.prisma?.eu,
  ].filter(Boolean)

  await Promise.all(clients.map(client => client?.$disconnect()))
}

/**
 * Health check for a specific region's database
 */
export async function checkDatabaseHealth(region: RegionCode): Promise<boolean> {
  try {
    const client = getPrismaClient(region)
    await client.$queryRaw`SELECT 1`
    return true
  } catch (error) {
    console.error(`Database health check failed for region ${region}:`, error)
    return false
  }
}

/**
 * Get database connection info for debugging
 */
export function getDatabaseInfo(region: RegionCode): {
  region: RegionCode
  hasUrl: boolean
  isConnected: boolean
} {
  const url = DATABASE_URLS[region]
  const hasUrl = !!url
  const isConnected = !!globalForPrisma.prisma?.[region]

  return {
    region,
    hasUrl,
    isConnected,
  }
}
