import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'

/**
 * PATCH /api/cart/:id
 * Update cart item quantity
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
    
    const body = await request.json()
    const { quantity } = body

    if (!quantity || quantity < 1) {
      return NextResponse.json(
        { error: 'Invalid quantity' },
        { status: 400 }
      )
    }

    // Verify item belongs to customer
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: params.id,
        userId: customer.id,
      },
      include: { product: true },
    })

    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      )
    }

    // Check stock availability
    if (cartItem.product.stock < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock', available: cartItem.product.stock },
        { status: 400 }
      )
    }

    // Update quantity
    const updatedItem = await prisma.cartItem.update({
      where: { id: params.id },
      data: { quantity },
      include: { product: true },
    })

    return NextResponse.json({
      success: true,
      cartItem: updatedItem,
    })
  } catch (error) {
    console.error('Update cart item error:', error)
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/cart/:id
 * Remove item from cart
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
    const cartItem = await prisma.cartItem.findFirst({
      where: {
        id: params.id,
        userId: customer.id,
      },
    })

    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      )
    }

    await prisma.cartItem.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Item removed from cart',
    })
  } catch (error) {
    console.error('Delete cart item error:', error)
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    )
  }
}
