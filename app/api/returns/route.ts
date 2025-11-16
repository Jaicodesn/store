import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const { orderId, reason, description, items, refundAmount } = await req.json()

    const returnRequest = await prisma.return.create({
      data: {
        orderId,
        reason,
        description,
        items,
        refundAmount,
        status: 'REQUESTED',
      },
    })

    // Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PROCESSING' },
    })

    return NextResponse.json(returnRequest)
  } catch (error) {
    console.error('Return request error:', error)
    return NextResponse.json(
      { error: 'Failed to create return request' },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const orderId = searchParams.get('orderId')

    if (orderId) {
      const returns = await prisma.return.findMany({
        where: { orderId },
        include: { order: true },
      })
      return NextResponse.json(returns)
    }

    const allReturns = await prisma.return.findMany({
      include: { order: true },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(allReturns)
  } catch (error) {
    console.error('Fetch returns error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch returns' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, status, refundedAt } = await req.json()

    const returnRequest = await prisma.return.update({
      where: { id },
      data: {
        status,
        ...(status === 'APPROVED' && { approvedAt: new Date() }),
        ...(status === 'REFUNDED' && { refundedAt: refundedAt || new Date() }),
      },
    })

    // If refunded, update order payment status
    if (status === 'REFUNDED') {
      await prisma.order.update({
        where: { id: returnRequest.orderId },
        data: { paymentStatus: 'REFUNDED' },
      })
    }

    return NextResponse.json(returnRequest)
  } catch (error) {
    console.error('Update return error:', error)
    return NextResponse.json(
      { error: 'Failed to update return' },
      { status: 500 }
    )
  }
}
