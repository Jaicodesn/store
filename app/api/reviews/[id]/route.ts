import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyNonGuestCustomer } from '@/lib/customerAuth'

/**
 * PATCH /api/reviews/:id
 * Update own review
 * Required: Customer authentication (non-guest)
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Verify review belongs to customer
    const existingReview = await prisma.review.findFirst({
      where: {
        id: params.id,
        userId: customer.userId,
      },
    })

    if (!existingReview) {
      return NextResponse.json(
        { error: 'Review not found or you do not have permission to edit it' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { rating, title, comment } = body

    // Validate rating if provided
    if (rating && (rating < 1 || rating > 5)) {
      return NextResponse.json(
        { error: 'Rating must be between 1 and 5' },
        { status: 400 }
      )
    }

    const review = await prisma.review.update({
      where: { id: params.id },
      data: {
        ...(rating && { rating }),
        ...(title !== undefined && { title }),
        ...(comment && { comment }),
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      review,
      message: 'Review updated successfully',
    })
  } catch (error) {
    console.error('Update review error:', error)
    return NextResponse.json(
      { error: 'Failed to update review' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/reviews/:id
 * Delete own review
 * Required: Customer authentication (non-guest)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Verify review belongs to customer
    const review = await prisma.review.findFirst({
      where: {
        id: params.id,
        userId: customer.userId,
      },
    })

    if (!review) {
      return NextResponse.json(
        { error: 'Review not found or you do not have permission to delete it' },
        { status: 404 }
      )
    }

    await prisma.review.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Review deleted successfully',
    })
  } catch (error) {
    console.error('Delete review error:', error)
    return NextResponse.json(
      { error: 'Failed to delete review' },
      { status: 500 }
    )
  }
}
