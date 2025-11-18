import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'

/**
 * GET /api/wishlist/check/:productId
 * Check if product is in wishlist
 * Required: Customer authentication
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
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

    const wishlistItem = await prisma.wishlist.findFirst({
      where: {
        userId: customer.id,
        productId: params.productId,
      },
    })

    return NextResponse.json({
      success: true,
      inWishlist: !!wishlistItem,
      wishlistItemId: wishlistItem?.id || null,
    })
  } catch (error) {
    console.error('Check wishlist error:', error)
    return NextResponse.json(
      { error: 'Failed to check wishlist' },
      { status: 500 }
    )
  }
}
