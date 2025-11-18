import { NextRequest } from 'next/server'
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'
import { prisma } from '@/lib/prisma'

/**
 * PATCH /api/admin/orders/[id]/shipping
 * Update shipping status (shipping team)
 * Required permission: shipping.update
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, PERMISSIONS.SHIPPING_UPDATE)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to update shipping')
  }

  try {
    const body = await request.json()
    const { trackingNumber, carrier, status } = body

    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        trackingNumber,
        carrier,
        status: status || 'SHIPPED',
        updatedAt: new Date()
      }
    })

    return Response.json({
      success: true,
      order,
      updatedBy: admin.email
    })
  } catch (error) {
    return Response.json(
      { error: 'Failed to update shipping' },
      { status: 500 }
    )
  }
}
