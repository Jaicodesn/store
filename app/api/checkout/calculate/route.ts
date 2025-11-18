import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'
import { calculateTax } from '@/lib/tax'
import { calculateShipping } from '@/lib/shipping'

/**
 * POST /api/checkout/calculate
 * Calculate order totals (subtotal, tax, shipping, total)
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
    const { cartItems, addressId } = body

    if (!cartItems || cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    if (!addressId) {
      return NextResponse.json(
        { error: 'Shipping address is required' },
        { status: 400 }
      )
    }

    // Get address
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: customer.userId,
      },
    })

    if (!address) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      )
    }

    // Calculate subtotal
    const subtotal = cartItems.reduce((sum: number, item: any) => {
      return sum + (item.price * item.quantity)
    }, 0)

    // Calculate tax based on region
    const taxBreakdown = calculateTax({
      region,
      subtotal,
      state: address.state,
    })

    // Calculate shipping
    const shippingDetails = await calculateShipping(
      region,
      {
        city: address.city,
        state: address.state,
        zipCode: address.zipCode,
      },
      subtotal
    )

    // Calculate total
    const total = subtotal + taxBreakdown.totalTax + shippingDetails.cost

    return NextResponse.json({
      success: true,
      breakdown: {
        subtotal,
        tax: taxBreakdown.totalTax,
        shipping: shippingDetails.cost,
        total,
        taxBreakdown,
        shippingDetails,
      },
      region,
    })
  } catch (error) {
    console.error('Calculate checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to calculate totals' },
      { status: 500 }
    )
  }
}
