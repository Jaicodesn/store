import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    const { orderId, reason, description, items, refundAmount, returnMethod = 'DROP_OFF' } = await req.json()

    // Fetch order details
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    })
    
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Fetch user details (use userId from order)
    const user = await prisma.user.findUnique({
      where: { id: order.userId },
    })

    // Create return request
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

    // Generate return label immediately (Amazon-style)
    const returnCode = `RET-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    const trackingNumber = `TRACK-${Math.random().toString(36).substr(2, 12).toUpperCase()}`
    const carrier = returnMethod === 'PICKUP' ? 'UPS' : 'USPS'
    
    // Generate QR code data (carrier can scan this)
    const qrCodeData = JSON.stringify({
      returnCode,
      trackingNumber,
      orderId,
      carrier,
      customerName: user?.name || user?.email || 'Customer',
      customerEmail: user?.email || '',
      returnDate: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    })
    
    // QR code URL (in production, use actual QR generator like qrcode.js or API)
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrCodeData)}`
    
    const labelInfo = {
      returnCode,
      returnMethod,
      trackingNumber,
      carrier,
      // Traditional printable label
      labelUrl: `https://shipping-labels.example.com/${returnCode}.pdf`,
      // QR code for carrier scanning (no printer needed!)
      qrCodeUrl,
      qrCodeData, // Raw data for validation
      // Store barcode (linear barcode as backup)
      barcodeUrl: `https://barcode.tec-it.com/barcode.ashx?data=${returnCode}&code=Code128&translate-esc=on`,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      instructions: returnMethod === 'DROP_OFF' 
        ? 'Show QR code at USPS/UPS Store - no printer needed! Or print label if preferred.'
        : 'Show QR code to driver when they arrive for pickup',
      dropOffLocation: returnMethod === 'DROP_OFF' ? 'Nearest Post Office or UPS Store' : null,
      pickupDate: returnMethod === 'PICKUP' ? new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() : null,
    }

    return NextResponse.json({
      ...returnRequest,
      label: labelInfo,
      message: 'Return approved! Print your prepaid label and ship within 7 days.',
    })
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
