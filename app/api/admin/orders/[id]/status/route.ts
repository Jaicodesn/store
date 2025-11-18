import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const body = await request.json()
    const { status, trackingNumber } = body

    // Validate status transitions
    const order = await prisma.order.findUnique({
      where: { id: params.id }
    })

    if (!order) {
      return Response.json({ error: 'Order not found' }, { status: 404 })
    }

    const validTransitions: Record<string, string[]> = {
      'PENDING': ['PROCESSING', 'CANCELLED'],
      'PROCESSING': ['SHIPPED', 'CANCELLED'],
      'SHIPPED': ['DELIVERED'],
      'DELIVERED': [],
      'CANCELLED': []
    }

    if (validTransitions[order.status] && !validTransitions[order.status].includes(status)) {
      return Response.json({ 
        error: `Invalid status transition from ${order.status} to ${status}` 
      }, { status: 400 })
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        status,
        trackingNumber,
        updatedAt: new Date()
      }
    })

    return Response.json(updatedOrder)
  } catch (error) {
    return Response.json({ error: 'Failed to update order status' }, { status: 500 })
  }
}
