import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  return Response.json({
    id: params.id,
    customerId: 'user1',
    customerEmail: 'customer@example.com',
    subject: 'Order issue',
    status: 'OPEN',
    priority: 'HIGH',
    messages: [
      { text: 'I have an issue with my order', from: 'customer', timestamp: new Date() },
      { text: 'We are looking into it', from: 'admin', timestamp: new Date() }
    ],
    createdAt: new Date(),
    assignedTo: null
  })
}
