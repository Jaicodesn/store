import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    const where: any = {}
    if (status) where.status = status

    const returns = await prisma.return.findMany({
      where,
      include: {
        order: {
          include: {
            user: {
              select: {
                email: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return Response.json(returns)
  } catch (error) {
    return Response.json({ error: 'Failed to fetch returns' }, { status: 500 })
  }
}
