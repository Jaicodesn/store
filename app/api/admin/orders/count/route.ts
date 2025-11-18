import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const orders = await prisma.order.groupBy({
      by: ['status'],
      _count: {
        id: true
      }
    })

    const counts = orders.reduce((acc: any, item) => {
      acc[item.status] = item._count.id
      return acc
    }, {})

    return Response.json(counts)
  } catch (error) {
    return Response.json({ error: 'Failed to count orders' }, { status: 500 })
  }
}
