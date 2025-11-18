import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'

/**
 * GET /api/admin/products
 * List all products with filtering (content team, warehouse, etc.)
 * Required permission: products.view
 */
export async function GET(request: NextRequest) {
  const admin = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_VIEW)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to view products')
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)
    
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const lowStock = searchParams.get('lowStock')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    // Build filter query
    const where: any = {}
    
    if (category) {
      where.category = category
    }
    
    if (featured === 'true') {
      where.featured = true
    }
    
    if (lowStock === 'true') {
      where.stock = { lte: prisma.product.fields.lowStockAlert }
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              reviews: true,
              orderItems: true,
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      region,
    })
  } catch (error) {
    console.error('Admin fetch products error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/admin/products
 * Create a new product (content team)
 * Required permission: products.create
 */
export async function POST(request: NextRequest) {
  const admin = verifyAdminPermission(request, PERMISSIONS.PRODUCTS_CREATE)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to create products')
  }

  try {
    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)
    
    const body = await request.json()
    const {
      name,
      description,
      price,
      comparePrice,
      category,
      subCategory,
      brand,
      sku,
      stock,
      lowStockAlert,
      sizes,
      colors,
      images,
      featured,
      trending,
      tags,
      seoTitle,
      seoDescription,
    } = body

    // Validate required fields
    if (!name || !description || !price || !category || !sku || stock === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, price, category, sku, stock' },
        { status: 400 }
      )
    }

    // Check if SKU already exists
    const existingProduct = await prisma.product.findUnique({
      where: { sku },
    })

    if (existingProduct) {
      return NextResponse.json(
        { error: 'Product with this SKU already exists' },
        { status: 409 }
      )
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        category,
        subCategory: subCategory || null,
        brand: brand || null,
        sku,
        stock: parseInt(stock),
        lowStockAlert: lowStockAlert ? parseInt(lowStockAlert) : 10,
        sizes: sizes || [],
        colors: colors || [],
        images: images || [],
        featured: featured || false,
        trending: trending || false,
        tags: tags || [],
        seoTitle: seoTitle || name,
        seoDescription: seoDescription || description.substring(0, 160),
      },
    })

    return NextResponse.json({
      success: true,
      product,
      createdBy: admin.email,
      region,
      message: 'Product created successfully',
    }, { status: 201 })
  } catch (error) {
    console.error('Admin create product error:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
