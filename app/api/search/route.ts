import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'

/**
 * GET /api/search?q=query&category=xxx&minPrice=xxx&maxPrice=xxx&sort=xxx
 * Search products
 * Public endpoint (no authentication required)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q') || ''
    const category = searchParams.get('category')
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const sort = searchParams.get('sort') || 'relevance'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '24')
    const skip = (page - 1) * limit

    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const where: any = {}

    // Text search in name and description
    if (query) {
      where.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { category: { contains: query, mode: 'insensitive' } },
      ]
    }

    // Category filter
    if (category && category !== 'all') {
      where.category = category
    }

    // Price range filter
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = parseFloat(minPrice)
      if (maxPrice) where.price.lte = parseFloat(maxPrice)
    }

    // Only show products with stock
    where.stock = { gt: 0 }

    // Determine sort order
    let orderBy: any = {}
    switch (sort) {
      case 'price-asc':
        orderBy = { price: 'asc' }
        break
      case 'price-desc':
        orderBy = { price: 'desc' }
        break
      case 'newest':
        orderBy = { createdAt: 'desc' }
        break
      case 'popular':
        orderBy = { orderCount: 'desc' }
        break
      case 'relevance':
      default:
        orderBy = { name: 'asc' }
        break
    }

    const [products, totalCount, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          price: true,
          comparePrice: true,
          images: true,
          stock: true,
          category: true,
          featured: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
      // Get available categories for filters
      prisma.product.findMany({
        where: query ? where : {},
        select: { category: true },
        distinct: ['category'],
      }),
    ])

    // Get price range for filters
    const priceRange = await prisma.product.aggregate({
      where: query ? where : {},
      _min: { price: true },
      _max: { price: true },
    })

    return NextResponse.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
      filters: {
        categories: categories.map(c => c.category).filter(Boolean),
        priceRange: {
          min: priceRange._min.price || 0,
          max: priceRange._max.price || 10000,
        },
      },
      query,
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Failed to search products' },
      { status: 500 }
    )
  }
}
