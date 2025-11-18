import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const orders = await prisma.order.findMany({
      select: {
        total: true,
        tax: true
      }
    })

    const totalTaxCollected = orders.reduce((sum, order) => sum + (order.tax || 0), 0)
    const taxRate = 0.18 // 18% GST

    return Response.json({
      totalTaxCollected,
      taxRate,
      description: '18% GST on all orders'
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch tax data' }, { status: 500 })
  }
}
