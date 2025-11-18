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
    const body = await request.json()
    const { reason } = body

    // First get the current return request
    const currentReturn = await prisma.return.findUnique({
      where: { id: params.id },
    })

    if (!currentReturn) {
      return Response.json({ error: 'Return not found' }, { status: 404 })
    }

    const returnRequest = await prisma.return.update({
      where: { id: params.id },
      data: {
        status: 'REJECTED',
        description: reason ? `${currentReturn.description}\n\nRejection reason: ${reason}` : currentReturn.description
      }
    })

    return Response.json(returnRequest)
  } catch (error) {
    return Response.json({ error: 'Failed to reject return' }, { status: 500 })
  }
}
