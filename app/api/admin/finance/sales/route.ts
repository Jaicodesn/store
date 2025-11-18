import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const orders = await prisma.order.findMany({
      where: {
        status: 'DELIVERED'
      }
    })

    const totalSales = orders.reduce((sum, order) => sum + order.total, 0)
    const orderCount = orders.length
    const averageOrderValue = orderCount > 0 ? totalSales / orderCount : 0

    return Response.json({
      totalSales,
      orderCount,
      averageOrderValue: Math.round(averageOrderValue)
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch sales data' }, { status: 500 })
  }
}
