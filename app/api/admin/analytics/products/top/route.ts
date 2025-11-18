import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const orderItems = await prisma.orderItem.groupBy({
      by: ['productId', 'name'],
      _sum: {
        quantity: true,
        price: true
      },
      _count: {
        id: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 10
    })

    const topProducts = orderItems.map(item => ({
      productId: item.productId,
      name: item.name,
      totalSales: item._count.id,
      totalQuantity: item._sum.quantity || 0,
      totalRevenue: Math.round((item._sum.price || 0) * (item._sum.quantity || 0))
    }))

    return Response.json(topProducts)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch top products' }, { status: 500 })
  }
}
