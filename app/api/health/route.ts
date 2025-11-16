import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: Date.now(),
    checks: {
      database: 'unknown',
      memory: 'unknown',
    },
  }

  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`
    healthcheck.checks.database = 'healthy'

    // Check memory usage
    const memUsage = process.memoryUsage()
    const memUsageMB = Math.round(memUsage.heapUsed / 1024 / 1024)
    healthcheck.checks.memory = `${memUsageMB}MB used`

    return NextResponse.json(healthcheck, { status: 200 })
  } catch (error) {
    healthcheck.message = 'Unhealthy'
    healthcheck.checks.database = 'unhealthy'
    return NextResponse.json(healthcheck, { status: 503 })
  }
}
