import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  const body = await request.json()
  const { resolution, satisfactionRating } = body

  return Response.json({
    success: true,
    ticketId: params.id,
    status: 'CLOSED',
    resolution,
    satisfactionRating
  })
}
