/**
 * Customer Authentication Utilities
 * Verify customer JWT tokens and authorization
 */

import { NextRequest } from 'next/server'
import * as jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'vasudha_jwt_secret_key_2024_secure_token'

export interface CustomerUser {
  id: string
  userId: string
  email: string
  name?: string
  isGuest: boolean
}

/**
 * Verify customer JWT token from Authorization header
 */
export async function verifyCustomerAuth(request: NextRequest): Promise<CustomerUser | null> {
  try {
    const authHeader = request.headers.get('Authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any
      
      // Check if it's a customer (not admin)
      if (decoded.role !== 'CUSTOMER' && decoded.role !== 'GUEST') {
        return null
      }

      return {
        id: decoded.customerId || decoded.id,
        userId: decoded.userId || decoded.id,
        email: decoded.email,
        name: decoded.name,
        isGuest: decoded.role === 'GUEST',
      }
    } catch (jwtError) {
      console.error('JWT verification failed:', jwtError)
      return null
    }
  } catch (error) {
    console.error('Customer auth error:', error)
    return null
  }
}

/**
 * Verify customer is not a guest (full customer account required)
 */
export async function verifyNonGuestCustomer(request: NextRequest): Promise<CustomerUser | null> {
  const customer = await verifyCustomerAuth(request)
  
  if (!customer || customer.isGuest) {
    return null
  }
  
  return customer
}

/**
 * Get customer from token without throwing error
 */
export async function getCustomerFromToken(request: NextRequest): Promise<CustomerUser | null> {
  return verifyCustomerAuth(request)
}
