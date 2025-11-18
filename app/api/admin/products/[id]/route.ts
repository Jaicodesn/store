import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'

/**
 * GET /api/admin/products/[id]
 * Get single product details (any admin)
 * Required permission: products.view
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_VIEW)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to view products')
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
        orderItems: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            order: {
              select: {
                orderNumber: true,
                status: true,
                createdAt: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
            orderItems: true,
            cartItems: true,
            wishlist: true,
          },
        },
      },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      product,
      region,
    })
  } catch (error) {
    console.error('Admin fetch product error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/admin/products/[id]
 * Update product details (content team)
 * Required permission: products.update
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_UPDATE)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to update products')
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)
    
    const body = await request.json()
    
    // Extract fields that can be updated
    const updateData: any = {}
    
    // Content fields
    if (body.name !== undefined) updateData.name = body.name
    if (body.description !== undefined) updateData.description = body.description
    if (body.price !== undefined) updateData.price = parseFloat(body.price)
    if (body.comparePrice !== undefined) updateData.comparePrice = body.comparePrice ? parseFloat(body.comparePrice) : null
    if (body.category !== undefined) updateData.category = body.category
    if (body.subCategory !== undefined) updateData.subCategory = body.subCategory
    if (body.brand !== undefined) updateData.brand = body.brand
    if (body.images !== undefined) updateData.images = body.images
    if (body.sizes !== undefined) updateData.sizes = body.sizes
    if (body.colors !== undefined) updateData.colors = body.colors
    if (body.featured !== undefined) updateData.featured = body.featured
    if (body.trending !== undefined) updateData.trending = body.trending
    if (body.tags !== undefined) updateData.tags = body.tags
    if (body.seoTitle !== undefined) updateData.seoTitle = body.seoTitle
    if (body.seoDescription !== undefined) updateData.seoDescription = body.seoDescription
    
    // Inventory fields (requires products.inventory permission)
    if (body.stock !== undefined || body.lowStockAlert !== undefined) {
      const hasInventoryPerm = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_INVENTORY)
      if (!hasInventoryPerm) {
        return forbiddenResponse('You do not have permission to update inventory')
      }
      if (body.stock !== undefined) updateData.stock = parseInt(body.stock)
      if (body.lowStockAlert !== undefined) updateData.lowStockAlert = parseInt(body.lowStockAlert)
    }

    updateData.updatedAt = new Date()

    const product = await prisma.product.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      product,
      updatedBy: admin.email,
      region,
    })
  } catch (error) {
    console.error('Admin update product error:', error)
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/products/[id]
 * Delete a product (content team, super admin)
 * Required permission: products.delete
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_DELETE)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to delete products')
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    // Check if product has any orders
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            orderItems: true,
          },
        },
      },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Prevent deletion if product has orders (data integrity)
    if (product._count.orderItems > 0) {
      return NextResponse.json(
        { 
          error: 'Cannot delete product with existing orders',
          suggestion: 'Consider marking it as out of stock instead',
          orderCount: product._count.orderItems,
        },
        { status: 400 }
      )
    }

    // Delete product (cascades to reviews, cart items, wishlist)
    await prisma.product.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
      deletedBy: admin.email,
      deletedProduct: {
        id: product.id,
        name: product.name,
        sku: product.sku,
      },
      region,
    })
  } catch (error) {
    console.error('Admin delete product error:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
