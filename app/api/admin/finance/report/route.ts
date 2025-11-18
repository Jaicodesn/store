import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {}
    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      }
    }

    const orders = await prisma.order.findMany({
      where,
      select: {
        total: true,
        subtotal: true,
        tax: true,
        createdAt: true,
        status: true
      }
    })

    const report = {
      period: { startDate, endDate },
      totalOrders: orders.length,
      totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
      totalTax: orders.reduce((sum, order) => sum + (order.tax || 0), 0),
      ordersByStatus: orders.reduce((acc: any, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1
        return acc
      }, {})
    }

    return Response.json(report)
  } catch (error) {
    return Response.json({ error: 'Failed to generate report' }, { status: 500 })
  }
}
