import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const returnRequest = await prisma.return.update({
      where: { id: params.id },
      data: {
        status: 'REFUNDED',
        refundedAt: new Date()
      }
    })

    // Update order payment status
    await prisma.order.update({
      where: { id: returnRequest.orderId },
      data: {
        paymentStatus: 'REFUNDED'
      }
    })

    return Response.json(returnRequest)
  } catch (error) {
    return Response.json({ error: 'Failed to process refund' }, { status: 500 })
  }
}
