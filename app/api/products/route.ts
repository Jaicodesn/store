import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'

export async function GET(req: NextRequest) {
  try {
    // Get region from request (set by middleware)
    const region = getRegionFromApiRequest(req)
    const prisma = getPrismaClient(region)
    
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const where: any = {}

    if (category && category !== 'all') {
      where.category = category
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ]
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { [sortBy]: order },
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    })

    // Calculate average rating for each product
    const productsWithRatings = products.map(product => {
      const avgRating = product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0

      return {
        ...product,
        averageRating: avgRating,
        reviewCount: product.reviews.length,
      }
    })

    return NextResponse.json(productsWithRatings)
  } catch (error) {
    console.error('Fetch products error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const region = getRegionFromApiRequest(req)
    const prisma = getPrismaClient(region)
    
    const data = await req.json()

    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        comparePrice: data.comparePrice,
        category: data.category,
        subCategory: data.subCategory,
        brand: data.brand,
        sku: data.sku,
        stock: data.stock,
        lowStockAlert: data.lowStockAlert || 10,
        sizes: data.sizes || [],
        colors: data.colors || [],
        images: data.images || [],
        featured: data.featured || false,
        trending: data.trending || false,
        tags: data.tags || [],
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const region = getRegionFromApiRequest(req)
    const prisma = getPrismaClient(region)
    
    const { id, ...data } = await req.json()

    const product = await prisma.product.update({
      where: { id },
      data,
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error('Update product error:', error)
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const region = getRegionFromApiRequest(req)
    const prisma = getPrismaClient(region)
    
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      )
    }

    await prisma.product.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
