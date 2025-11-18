import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'

/**
 * PATCH /api/addresses/:id/default
 * Set address as default
 * Required: Customer authentication
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Verify address belongs to customer
    const address = await prisma.address.findFirst({
      where: {
        id: params.id,
        userId: customer.id,
      },
    })

    if (!address) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      )
    }

    // Unset all default addresses
    await prisma.address.updateMany({
      where: { userId: customer.id, isDefault: true },
      data: { isDefault: false },
    })

    // Set this address as default
    const updatedAddress = await prisma.address.update({
      where: { id: params.id },
      data: { isDefault: true },
    })

    return NextResponse.json({
      success: true,
      address: updatedAddress,
      message: 'Default address updated',
    })
  } catch (error) {
    console.error('Set default address error:', error)
    return NextResponse.json(
      { error: 'Failed to set default address' },
      { status: 500 }
    )
  }
}
