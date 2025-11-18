import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'

// Mock ticket data (in production, this would be in database)
const mockTickets = [
  {
    id: '1',
    customerId: 'user1',
    customerEmail: 'customer@example.com',
    subject: 'Order issue',
    status: 'OPEN',
    priority: 'HIGH',
    messages: [
      { text: 'I have an issue with my order', from: 'customer', timestamp: new Date() }
    ],
    createdAt: new Date(),
    assignedTo: null
  }
]

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const search = searchParams.get('search')

    let filtered = [...mockTickets]

    if (status) {
      filtered = filtered.filter(t => t.status === status)
    }

    if (priority) {
      filtered = filtered.filter(t => t.priority === priority)
    }

    if (search) {
      filtered = filtered.filter(t => 
        t.subject.toLowerCase().includes(search.toLowerCase()) ||
        t.customerEmail.toLowerCase().includes(search.toLowerCase())
      )
    }

    return Response.json(filtered)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch tickets' }, { status: 500 })
  }
}
