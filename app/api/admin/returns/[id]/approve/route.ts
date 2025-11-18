import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

// Mark return as received at warehouse (after customer ships it back)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const body = await request.json()
    const { condition, notes } = body

    const returnRequest = await prisma.return.findUnique({
      where: { id: params.id },
    })

    if (!returnRequest) {
      return Response.json({ error: 'Return request not found' }, { status: 404 })
    }

    if (returnRequest.status !== 'REQUESTED') {
      return Response.json({ error: 'Return already processed' }, { status: 400 })
    }

    // Mark as approved (received at warehouse and verified)
    const updatedReturn = await prisma.return.update({
      where: { id: params.id },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
        description: notes ? `${returnRequest.description}\n\nWarehouse Notes: ${notes}` : returnRequest.description,
      }
    })

    return Response.json({
      ...updatedReturn,
      message: 'Return received and approved. Ready for refund processing.',
    })
  } catch (error) {
    return Response.json({ error: 'Failed to process return' }, { status: 500 })
  }
}
