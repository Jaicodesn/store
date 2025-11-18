import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const returns = await prisma.return.findMany()

    const total = returns.length
    const approved = returns.filter(r => r.status === 'APPROVED' || r.status === 'REFUNDED').length
    const approvalRate = total > 0 ? (approved / total) * 100 : 0

    const reasonCounts = returns.reduce((acc: any, ret) => {
      acc[ret.reason] = (acc[ret.reason] || 0) + 1
      return acc
    }, {})

    const commonReasons = Object.entries(reasonCounts)
      .sort(([, a]: any, [, b]: any) => b - a)
      .slice(0, 5)
      .map(([reason]) => reason)

    return Response.json({
      totalReturns: total,
      approvedReturns: approved,
      approvalRate: Math.round(approvalRate * 100) / 100,
      commonReasons
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch return stats' }, { status: 500 })
  }
}
