import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    // Check if app can serve requests
    await prisma.$queryRaw`SELECT 1`
    
    return NextResponse.json({
      ready: true,
      timestamp: Date.now(),
    }, { status: 200 })
  } catch (error) {
    return NextResponse.json({
      ready: false,
      error: 'Not ready to serve requests',
    }, { status: 503 })
  }
}
