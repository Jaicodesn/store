import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyCustomerAuth } from '@/lib/customerAuth'
import { calculateTax } from '@/lib/tax'
import { calculateShipping } from '@/lib/shipping'

/**
 * POST /api/checkout/create-order
 * Create order from cart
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
    const { addressId, paymentMethod } = body

    if (!addressId) {
      return NextResponse.json(
        { error: 'Shipping address is required' },
        { status: 400 }
      )
    }

    // Get customer's cart with product details
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: customer.id },
      include: { 
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            stock: true,
            images: true,
          }
        }
      },
    })

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      )
    }

    // Get address
    const address = await prisma.address.findFirst({
      where: {
        id: addressId,
        userId: customer.id,
      },
    })

    if (!address) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      )
    }

    // Validate stock for all items
    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return NextResponse.json(
          { 
            error: `Insufficient stock for ${item.product.name}`, 
            available: item.product.stock 
          },
          { status: 400 }
        )
      }
    }

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => 
      sum + (item.product.price * item.quantity), 0
    )

    const taxBreakdown = calculateTax({
      region,
      subtotal,
      state: address.state,
    })

    const shippingDetails = await calculateShipping(
      region,
      {
        city: address.city,
        state: address.state,
        zipCode: address.zipCode,
      },
      subtotal
    )

    const total = subtotal + taxBreakdown.totalTax + shippingDetails.cost

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: customer.id,
        status: 'PENDING',
        subtotal,
        tax: taxBreakdown.totalTax,
        shipping: shippingDetails.cost,
        total,
        shippingAddress: `${address.fullName}\n${address.addressLine1}\n${address.addressLine2 ? address.addressLine2 + '\n' : ''}${address.city}, ${address.state} ${address.zipCode}\n${address.country}\nPhone: ${address.phone}`,
        billingAddress: `${address.fullName}\n${address.addressLine1}\n${address.addressLine2 ? address.addressLine2 + '\n' : ''}${address.city}, ${address.state} ${address.zipCode}\n${address.country}\nPhone: ${address.phone}`,
        paymentMethod: paymentMethod || 'COD',
        paymentStatus: 'PENDING',
        items: {
          create: cartItems.map(item => ({
            productId: item.productId,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            size: item.size || '',
            color: item.color || '',
            image: item.product.images[0] || '',
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    })

    // Update product stock
    for (const item of cartItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      })
    }

    // Clear cart
    await prisma.cartItem.deleteMany({
      where: { userId: customer.id },
    })

    return NextResponse.json({
      success: true,
      order,
      message: 'Order created successfully',
    })
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
