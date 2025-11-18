import { NextRequest } from 'next/server'
import { verifyAdminToken, unauthorizedResponse } from '@/lib/adminAuth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request)
  if (!admin) return unauthorizedResponse()

  try {
    const products = await prisma.product.findMany({
      select: {
        stock: true,
        price: true,
        lowStockAlert: true
      }
    })

    const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.lowStockAlert).length
    const outOfStock = products.filter(p => p.stock === 0).length
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0)

    return Response.json({
      lowStockItems: lowStock,
      outOfStockItems: outOfStock,
      totalInventoryValue: Math.round(totalValue),
      totalProducts: products.length
    })
  } catch (error) {
    return Response.json({ error: 'Failed to fetch inventory analytics' }, { status: 500 })
  }
}
