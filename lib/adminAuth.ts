import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'
import { hasPermission, hasAnyPermission, hasAllPermissions } from './permissions'
import { RegionCode, isValidRegion } from './regions'
import { getRegionFromApiRequest } from './regionContext'

const JWT_SECRET = process.env.JWT_SECRET || 'vasudha_jwt_secret_key_2024_secure_token'

/**
 * Admin Region Access Levels:
 * - GLOBAL: Can access all regions (super admins, finance team)
 * - REGIONAL: Can only access specific regions (warehouse managers, content team)
 * - SINGLE: Restricted to one region (local staff)
 */
export type AdminRegionAccess = 'GLOBAL' | 'REGIONAL' | 'SINGLE'

export interface AdminUser {
  id: string
  email: string
  role: 'ADMIN'
  permissions?: string[]
  adminId?: string
  department?: string
  regionAccess?: AdminRegionAccess
  allowedRegions?: RegionCode[] // Regions this admin can access
  primaryRegion?: RegionCode // Admin's primary region
}

export interface AuthUser {
  id: string
  email: string
  role: 'GUEST' | 'CUSTOMER' | 'ADMIN'
  isGuest?: boolean
  permissions?: string[]
  adminId?: string
}

export function verifyAdminToken(request: NextRequest): AdminUser | null {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, JWT_SECRET) as any

    if (decoded.role !== 'ADMIN') {
      return null
    }

    return {
      id: decoded.id,
      email: decoded.email,
      role: 'ADMIN',
      permissions: decoded.permissions || [],
      adminId: decoded.adminId,
      department: decoded.department,
      regionAccess: decoded.regionAccess || 'SINGLE',
      allowedRegions: decoded.allowedRegions || [decoded.primaryRegion || 'india'],
      primaryRegion: decoded.primaryRegion || 'india'
    }
  } catch (error) {
    return null
  }
}

/**
 * Check if admin has access to a specific region
 */
export function hasRegionAccess(admin: AdminUser, region: RegionCode): boolean {
  // Global access means all regions
  if (admin.regionAccess === 'GLOBAL') {
    return true
  }

  // Check if region is in allowed list
  return admin.allowedRegions?.includes(region) || false
}

/**
 * Verify admin has access to the current request's region
 */
export function verifyAdminRegionAccess(request: NextRequest): AdminUser | null {
  const admin = verifyAdminToken(request)
  if (!admin) return null

  // Get region from request
  const region = getRegionFromApiRequest(request)
  
  if (!hasRegionAccess(admin, region)) {
    console.warn(`Admin ${admin.email} attempted to access region ${region} without permission`)
    return null
  }

  return admin
}

/**
 * Verify admin has specific permission AND region access
 */
export function verifyAdminPermission(
  request: NextRequest,
  requiredPermission: string
): AdminUser | null {
  const admin = verifyAdminRegionAccess(request)
  if (!admin) return null

  const permissions = admin.permissions || []
  if (!hasPermission(permissions, requiredPermission)) {
    return null
  }

  return admin
}

/**
 * Verify admin has any of the required permissions AND region access
 */
export function verifyAdminAnyPermission(
  request: NextRequest,
  requiredPermissions: string[]
): AdminUser | null {
  const admin = verifyAdminRegionAccess(request)
  if (!admin) return null

  const permissions = admin.permissions || []
  if (!hasAnyPermission(permissions, requiredPermissions)) {
    return null
  }

  return admin
}

/**
 * Verify admin has all required permissions AND region access
 */
export function verifyAdminAllPermissions(
  request: NextRequest,
  requiredPermissions: string[]
): AdminUser | null {
  const admin = verifyAdminRegionAccess(request)
  if (!admin) return null

  const permissions = admin.permissions || []
  if (!hasAllPermissions(permissions, requiredPermissions)) {
    return null
  }

  return admin
}

/**
 * Get all regions accessible to an admin
 */
export function getAdminAccessibleRegions(admin: AdminUser): RegionCode[] {
  if (admin.regionAccess === 'GLOBAL') {
    return ['india', 'us', 'eu']
  }
  return admin.allowedRegions || [admin.primaryRegion || 'india']
}

export function unauthorizedResponse(message?: string) {
  return Response.json(
    { error: message || 'Unauthorized. Admin access required.' },
    { status: 401 }
  )
}

export function forbiddenResponse(message?: string) {
  return Response.json(
    { error: message || 'Forbidden. Insufficient permissions.' },
    { status: 403 }
  )
}
