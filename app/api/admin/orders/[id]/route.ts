import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    })

    if (!order) {
      return Response.json({ error: 'Order not found' }, { status: 404 })
    }

    return Response.json(order)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const body = await request.json()
    const { status, trackingNumber } = body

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
    return Response.json({ error: 'Failed to update order' }, { status: 500 })
  }
}
