import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'

/**
 * GET /api/addresses
 * Get customer's saved addresses
 * Required: Customer authentication
 */
export async function GET(request: NextRequest) {
  const customer = await verifyCustomerAuth(request)
  
  if (!customer) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    )
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const addresses = await prisma.address.findMany({
      where: { userId: customer.id },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    })

    return NextResponse.json({
      success: true,
      addresses,
      count: addresses.length,
    })
  } catch (error) {
    console.error('Get addresses error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch addresses' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/addresses
 * Create new address
 * Required: Customer authentication
 */
export async function POST(request: NextRequest) {
  const customer = await verifyCustomerAuth(request)
  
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
    const {
      fullName,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      country,
      phone,
      isDefault,
    } = body

    // Validate required fields
    if (!fullName || !addressLine1 || !city || !state || !zipCode || !country || !phone) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // If setting as default, unset other defaults
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: customer.id, isDefault: true },
        data: { isDefault: false },
      })
    }

    const address = await prisma.address.create({
      data: {
        userId: customer.id,
        fullName,
        addressLine1,
        addressLine2: addressLine2 || '',
        city,
        state,
        zipCode,
        country,
        phone,
        isDefault: isDefault || false,
      },
    })

    return NextResponse.json({
      success: true,
      address,
      message: 'Address created successfully',
    })
  } catch (error) {
    console.error('Create address error:', error)
    return NextResponse.json(
      { error: 'Failed to create address' },
      { status: 500 }
    )
  }
}
