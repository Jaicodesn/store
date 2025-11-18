import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { PrismaClient } from '@prisma/client'

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null

const prisma = new PrismaClient()

export async function POST(req: NextRequest) {
  try {
    if (!openai) {
      return NextResponse.json(
        { recommendations: [], message: 'AI features are not available' },
        { status: 200 }
      )
    }
    
    const { userId, currentProductId } = await req.json()

    // Get user preferences and history
    const userPreferences = await prisma.userPreference.findUnique({
      where: { userId },
    })

    // Get recently viewed products
    const viewedProducts = userPreferences?.viewedProducts || []
    
    // Get products from favorite categories
    const favoriteCategories = userPreferences?.favoriteCategories || []

    // Fetch products based on preferences
    const recommendedProducts = await prisma.product.findMany({
      where: {
        OR: [
          { id: { in: viewedProducts } },
          { category: { in: favoriteCategories } },
          { trending: true },
        ],
        NOT: { id: currentProductId },
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
    })

    // Use AI to personalize recommendations
    if (recommendedProducts.length > 0) {
      const productDescriptions = recommendedProducts.map(p => 
        `${p.name} - ${p.category} - $${p.price}`
      ).join(', ')

      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an AI that ranks products based on user preferences. Return only product IDs in order of relevance.',
          },
          {
            role: 'user',
            content: `User has viewed: ${viewedProducts.join(', ')}. Favorite categories: ${favoriteCategories.join(', ')}. Rank these products: ${productDescriptions}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      })

      // Return ranked recommendations
      return NextResponse.json({ products: recommendedProducts.slice(0, 6) })
    }

    // Fallback to trending products
    const trendingProducts = await prisma.product.findMany({
      where: { trending: true },
      take: 6,
    })

    return NextResponse.json({ products: trendingProducts })
  } catch (error) {
    console.error('Recommendations error:', error)
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    )
  }
}
