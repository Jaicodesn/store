import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'

/**
 * GET /api/admin/customers/:id
 * Get customer details with order history
 * Required: Admin authentication with customers.view permission
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, 'customers.view')
  
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized. Required permission: customers.view' },
      { status: 403 }
    )
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const customer = await prisma.user.findFirst({
      where: {
        id: params.id,
        role: 'CUSTOMER',
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        orders: {
          select: {
            id: true,
            status: true,
            total: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            product: {
              select: {
                id: true,
                name: true,
              },
            },
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Get order statistics
    const [orderStats, orderCount, reviewCount] = await Promise.all([
      prisma.order.aggregate({
        where: { userId: params.id },
        _sum: {
          total: true,
        },
      }),
      prisma.order.count({ where: { userId: params.id } }),
      prisma.review.count({ where: { userId: params.id } }),
    ])

    return NextResponse.json({
      success: true,
      customer: {
        ...customer,
        stats: {
          totalSpent: orderStats._sum?.total || 0,
          totalOrders: orderCount,
          totalReviews: reviewCount,
        },
      },
    })
  } catch (error) {
    console.error('Get customer error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/admin/customers/:id
 * Update customer details
 * Required: Admin authentication with customers.edit permission
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, 'customers.edit')
  
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized. Required permission: customers.edit' },
      { status: 403 }
    )
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const body = await request.json()
    const { name } = body

    const customer = await prisma.user.update({
      where: {
        id: params.id,
        role: 'CUSTOMER',
      },
      data: {
        ...(name && { name }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      customer,
      message: 'Customer updated successfully',
    })
  } catch (error) {
    console.error('Update customer error:', error)
    return NextResponse.json(
      { error: 'Failed to update customer' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/customers/:id
 * Delete customer account
 * Required: Admin authentication with customers.delete permission
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, 'customers.delete')
  
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized. Required permission: customers.delete' },
      { status: 403 }
    )
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    // Check if customer has active orders
    const activeOrders = await prisma.order.count({
      where: {
        userId: params.id,
        status: {
          in: ['PENDING', 'PROCESSING', 'SHIPPED'],
        },
      },
    })

    if (activeOrders > 0) {
      return NextResponse.json(
        { error: 'Cannot delete customer with active orders' },
        { status: 400 }
      )
    }

    // Delete customer (cascade will handle related records)
    await prisma.user.delete({
      where: {
        id: params.id,
        role: 'CUSTOMER',
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Customer deleted successfully',
    })
  } catch (error) {
    console.error('Delete customer error:', error)
    return NextResponse.json(
      { error: 'Failed to delete customer' },
      { status: 500 }
    )
  }
}
