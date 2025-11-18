import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const [orders, users, products] = await Promise.all([
      prisma.order.findMany(),
      prisma.user.count(),
      prisma.product.count()
    ])

    const totalOrders = orders.length
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    return Response.json({
      totalOrders,
      totalRevenue: Math.round(totalRevenue),
      totalCustomers: users,
      totalProducts: products,
      averageOrderValue: Math.round(averageOrderValue)
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
