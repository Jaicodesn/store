import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  return Response.json({
    averageResponseTime: 2.5, // hours
    averageResolutionTime: 24, // hours
    satisfactionScore: 4.5, // out of 5
    totalTickets: 150,
    openTickets: 23,
    resolvedTickets: 127
  })
}
