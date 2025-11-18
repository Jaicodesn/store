import { NextRequest, NextResponse } from 'next/server'
import { getPrismaClient } from '@/lib/prisma'
import { getRegionFromApiRequest } from '@/lib/regionContext'
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'

/**
 * GET /api/admin/customers
 * List all customers
 * Required: Admin authentication with customers.view permission
 */
export async function GET(request: NextRequest) {
  const admin = verifyAdminPermission(request, 'customers.view')
  
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized. Required permission: customers.view' },
      { status: 403 }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const isGuest = searchParams.get('isGuest')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    const region = getRegionFromApiRequest(request)
    const prisma = getPrismaClient(region)

    const where: any = {}

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (isGuest !== null && isGuest !== undefined) {
      where.isGuest = isGuest === 'true'
    }

    const [customers, totalCount] = await Promise.all([
      prisma.user.findMany({
        where: {
          ...where,
          role: 'CUSTOMER',
        },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              orders: true,
              reviews: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({
        where: {
          ...where,
          role: 'CUSTOMER',
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      customers,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    })
  } catch (error) {
    console.error('Get customers error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customers' },
      { status: 500 }
    )
  }
}
