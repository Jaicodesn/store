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
      },
      select: {
        createdAt: true,
        updatedAt: true
      }
    })

    const totalTime = orders.reduce((sum, order) => {
      const fulfillmentTime = new Date(order.updatedAt).getTime() - new Date(order.createdAt).getTime()
      return sum + fulfillmentTime
    }, 0)

    const averageFulfillmentTime = orders.length > 0 
      ? Math.round(totalTime / orders.length / (1000 * 60 * 60)) // Convert to hours
      : 0

    return Response.json({
      averageFulfillmentTimeHours: averageFulfillmentTime,
      totalDeliveredOrders: orders.length
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch fulfillment analytics' }, { status: 500 })
  }
}
