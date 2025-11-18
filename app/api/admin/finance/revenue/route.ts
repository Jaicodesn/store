import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') // daily, weekly, monthly, yearly

    const orders = await prisma.order.findMany({
      where: {
        status: 'DELIVERED'
      },
      select: {
        total: true,
        createdAt: true
      }
    })

    let totalRevenue = 0
    const revenueByPeriod: Record<string, number> = {}

    orders.forEach((order: { total: number; createdAt: Date }) => {
      totalRevenue += order.total

      if (period) {
        const date = new Date(order.createdAt)
        let key = ''
        
        switch (period) {
          case 'daily':
            key = date.toISOString().split('T')[0]
            break
          case 'weekly':
            const week = Math.ceil(date.getDate() / 7)
            key = `${date.getFullYear()}-W${week}`
            break
          case 'monthly':
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            break
          case 'yearly':
            key = String(date.getFullYear())
            break
        }

        revenueByPeriod[key] = (revenueByPeriod[key] || 0) + order.total
      }
    })

    return Response.json({
      totalRevenue,
      revenueByPeriod: period ? revenueByPeriod : undefined,
      period
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch revenue' }, { status: 500 })
  }
}
