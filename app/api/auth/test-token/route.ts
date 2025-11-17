import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key_for_development'

export async function POST(req: Request) {
  try {
    const { email, role } = await req.json()

    // For testing purposes - generate a token without actual authentication
    const user = {
      id: 'test_user_' + Math.random().toString(36).substring(7),
      email: email || 'test@example.com',
      role: role || 'customer',
      name: 'Test User',
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    return NextResponse.json({
      token,
      user,
      expiresIn: 86400,
      message: 'Test token generated successfully',
      usage: 'Add this token to Authorization header as: Bearer ' + token,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to generate test token' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Test Authentication Token Generator',
    usage: 'POST to this endpoint with optional { "email": "test@example.com", "role": "customer" }',
    roles: ['customer', 'admin'],
    example: {
      method: 'POST',
      body: {
        email: 'admin@test.com',
        role: 'admin',
      },
    },
  })
}
