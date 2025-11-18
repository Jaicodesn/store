import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const [totalCustomers, newCustomers, orders] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({
        where: {
          role: 'CUSTOMER',
          createdAt: { gte: thirtyDaysAgo }
        }
      }),
      prisma.order.findMany({
        select: {
          userId: true
        }
      })
    ])

    const uniqueCustomerIds = new Set(orders.map(o => o.userId))
    const returningCustomers = uniqueCustomerIds.size
    const retentionRate = totalCustomers > 0 ? (returningCustomers / totalCustomers) * 100 : 0

    return Response.json({
      totalCustomers,
      newCustomers,
      returningCustomers,
      retentionRate: Math.round(retentionRate * 100) / 100
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch customer analytics' }, { status: 500 })
  }
}
