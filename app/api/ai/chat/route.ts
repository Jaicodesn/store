import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { prisma } from '@/lib/prisma'

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null

// Fetch real data from database to provide context
async function getStoreContext() {
  try {
    // Get product stats
    const [productCount, priceStats, categories] = await Promise.all([
      prisma.product.count(),
      prisma.product.aggregate({
        _min: { price: true },
        _max: { price: true },
        _avg: { price: true },
      }),
      prisma.product.groupBy({
        by: ['category'],
        _count: true,
      }),
    ])

    // Get popular products
    const popularProducts = await prisma.product.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { featured: 'desc' },
      take: 5,
      select: {
        name: true,
        category: true,
        price: true,
        description: true,
      },
    })

    return {
      totalProducts: productCount,
      priceRange: {
        min: priceStats._min.price || 0,
        max: priceStats._max.price || 0,
        avg: priceStats._avg.price || 0,
      },
      categories: categories.map(c => ({ name: c.category, count: c._count })),
      popularProducts,
      returnPolicy: {
        window: '30 days',
        conditions: 'Items must be unworn with tags attached',
        instantLabel: 'Get instant QR code label - no printer needed!',
        refundTime: 'Refund processed within 5-7 days after we receive your return',
      },
    }
  } catch (error) {
    console.error('Failed to fetch store context:', error)
    return null
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!openai) {
      return NextResponse.json(
        { error: 'AI features are not configured. Please contact support.' },
        { status: 503 }
      )
    }
    
    const { message, context } = await req.json()

    // Fetch real store data
    const storeContext = await getStoreContext()

    // Build system prompt with real data
    const systemPrompt = `You are Vasudhā AI, a shopping assistant for an e-commerce fashion store.

STORE INFORMATION:
- Total Products: ${storeContext?.totalProducts || 'many'}
- Price Range: $${storeContext?.priceRange.min} - $${storeContext?.priceRange.max} (Average: $${storeContext?.priceRange.avg?.toFixed(2)})
- Categories: ${storeContext?.categories.map(c => `${c.name} (${c.count} items)`).join(', ') || 'Men, Women, Kids, Athletic'}

POPULAR PRODUCTS:
${storeContext?.popularProducts.map(p => `- ${p.name} (${p.category}) - $${p.price}: ${p.description}`).join('\n') || 'Check our featured collection!'}

RETURN POLICY:
- ${storeContext?.returnPolicy.window} return window
- ${storeContext?.returnPolicy.conditions}
- ${storeContext?.returnPolicy.instantLabel}
- ${storeContext?.returnPolicy.refundTime}

YOUR CAPABILITIES:
- Product recommendations based on preferences (style, category, price range)
- Order tracking and status updates
- Returns and refunds assistance (instant QR code labels!)
- Size and fit guidance
- Shopping questions and style advice

INSTRUCTIONS:
- Be friendly, helpful, and concise
- Use actual product data when recommending items
- Mention specific price ranges and categories we have
- For returns, emphasize our easy QR code system (no printer needed!)
- If asked about athletic wear, casual, formal, etc., recommend from our actual categories
- Always provide helpful, accurate information based on the store data above`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: message,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    })

    const reply = completion.choices[0].message.content

    return NextResponse.json({ 
      reply,
      storeData: storeContext ? {
        productCount: storeContext.totalProducts,
        priceRange: storeContext.priceRange,
        categories: storeContext.categories.map(c => c.name),
      } : null
    })
  } catch (error) {
    console.error('AI chat error:', error)
    return NextResponse.json(
      { error: 'Failed to generate response' },
      { status: 500 }
    )
  }
}
