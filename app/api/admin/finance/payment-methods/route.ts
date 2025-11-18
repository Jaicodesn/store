import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const orders = await prisma.order.findMany({
      select: {
        paymentMethod: true,
        total: true
      }
    })

    const breakdown = orders.reduce((acc: any, order) => {
      const method = order.paymentMethod || 'UNKNOWN'
      if (!acc[method]) {
        acc[method] = { count: 0, total: 0 }
      }
      acc[method].count += 1
      acc[method].total += order.total
      return acc
    }, {})

    return Response.json(breakdown)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch payment methods' }, { status: 500 })
  }
}
