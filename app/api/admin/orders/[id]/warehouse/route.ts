import { NextRequest } from 'next/server'
import { verifyAdminPermission, forbiddenResponse } from '@/lib/adminAuth'
import { PERMISSIONS } from '@/lib/permissions'
import { prisma } from '@/lib/prisma'

/**
 * PATCH /api/admin/orders/[id]/warehouse
 * Process order in warehouse (warehouse team)
 * Required permission: orders.process
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminPermission(request, PERMISSIONS.ORDERS_PROCESS)
  
  if (!admin) {
    return forbiddenResponse('You do not have permission to process orders')
  }

  try {
    const body = await request.json()
    const { action, notes } = body // action: 'picked', 'packed', 'ready_to_ship'

    const order = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: action === 'ready_to_ship' ? 'PROCESSING' : 'PENDING',
        notes: notes || undefined,
        updatedAt: new Date()
      }
    })

    return Response.json({
      success: true,
      order,
      processedBy: admin.email
    })
  } catch (error) {
    return Response.json(
      { error: 'Failed to process order' },
      { status: 500 }
    )
  }
}
