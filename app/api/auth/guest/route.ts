import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'vasudha_jwt_secret_key_2024_secure_token'

export async function POST(request: NextRequest) {
  try {
    // Create a guest user in the database
    const guestUser = await prisma.user.create({
      data: {
        email: `guest-${Date.now()}@shopvasudha.com`,
        name: 'Guest User',
        password: '', // No password for guest users
        role: 'CUSTOMER' // Guest users are customers with no password
      }
    })

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: guestUser.id,
        email: guestUser.email,
        role: guestUser.role,
        isGuest: true
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    return Response.json({
      user: {
        id: guestUser.id,
        email: guestUser.email,
        name: guestUser.name,
        role: guestUser.role,
        isGuest: true
      },
      token
    })
  } catch (error) {
    console.error('Guest login error:', error)
    return Response.json(
      { error: 'Failed to create guest session' },
      { status: 500 }
    )
  }
}
