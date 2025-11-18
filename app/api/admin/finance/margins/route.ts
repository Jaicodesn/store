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
        subtotal: true
      }
    })

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const totalCost = orders.reduce((sum, order) => sum + order.subtotal * 0.6, 0) // Assume 60% cost
    
    const grossProfit = totalRevenue - totalCost
    const netProfit = grossProfit - (totalRevenue * 0.1) // 10% operating costs
    const profitMargin = totalRevenue > 0 ? ((netProfit / totalRevenue) * 100) : 0

    return Response.json({
      grossProfit: Math.round(grossProfit),
      netProfit: Math.round(netProfit),
      profitMargin: Math.round(profitMargin * 100) / 100
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch margin data' }, { status: 500 })
  }
}
