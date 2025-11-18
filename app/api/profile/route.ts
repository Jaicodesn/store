import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyNonGuestCustomer } from '@/lib/customerAuth'
import bcrypt from 'bcryptjs'

/**
 * GET /api/profile
 * Get customer profile
 * Required: Customer authentication (non-guest)
 */
export async function GET(request: NextRequest) {
  const customer = await verifyNonGuestCustomer(request)
  
  if (!customer) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    )
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const user = await prisma.user.findUnique({
      where: { id: customer.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get order statistics
    const orderStats = await prisma.order.aggregate({
      where: { userId: customer.userId },
      _count: true,
      _sum: {
        total: true,
      },
    })

    return NextResponse.json({
      success: true,
      profile: {
        ...user,
        stats: {
          totalOrders: orderStats._count,
          totalSpent: orderStats._sum.total || 0,
        },
      },
    })
  } catch (error) {
    console.error('Get profile error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/profile
 * Update customer profile
 * Required: Customer authentication (non-guest)
 */
export async function PATCH(request: NextRequest) {
  const customer = await verifyNonGuestCustomer(request)
  
  if (!customer) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    )
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)
    
    const body = await request.json()
    const { name } = body

    const updatedUser = await prisma.user.update({
      where: { id: customer.userId },
      data: {
        ...(name && { name }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      profile: updatedUser,
      message: 'Profile updated successfully',
    })
  } catch (error) {
    console.error('Update profile error:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
