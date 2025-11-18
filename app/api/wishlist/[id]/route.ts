import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'

/**
 * DELETE /api/wishlist/:id
 * Remove item from wishlist
 * Required: Customer authentication
 */
export async function DELETE(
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

    // Verify item belongs to customer
    const wishlistItem = await prisma.wishlist.findFirst({
      where: {
        id: params.id,
        userId: customer.id,
      },
    })

    if (!wishlistItem) {
      return NextResponse.json(
        { error: 'Wishlist item not found' },
        { status: 404 }
      )
    }

    await prisma.wishlist.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Item removed from wishlist',
    })
  } catch (error) {
    console.error('Delete wishlist item error:', error)
    return NextResponse.json(
      { error: 'Failed to remove from wishlist' },
      { status: 500 }
    )
  }
}
