import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const customer = searchParams.get('customer')
    const format = searchParams.get('format')

    const where: any = {}
    if (status) where.status = status
    if (customer) {
      where.user = {
        email: customer
      }
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (format === 'csv') {
      return new Response('id,customer,total,status,date\n' + 
        orders.map(o => `${o.id},${o.user.email},${o.total},${o.status},${o.createdAt}`).join('\n'),
        {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': 'attachment; filename=orders.csv'
          }
        }
      )
    }

    return Response.json(orders)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}
