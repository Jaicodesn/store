import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const swaggerPath = path.join(process.cwd(), 'public', 'swagger.json')
    const swaggerContent = fs.readFileSync(swaggerPath, 'utf8')
    const swagger = JSON.parse(swaggerContent)

    return NextResponse.json(swagger, {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to load API documentation' },
      { status: 500 }
    )
  }
}
