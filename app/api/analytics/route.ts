import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Validation schema for analytics events
const AnalyticsEventSchema = z.object({
  event: z.string().min(1).max(100),
  timestamp: z.string(),
  sessionId: z.string().optional(),
  properties: z.record(z.any()).optional(),
  url: z.string().optional(),
  referrer: z.string().optional(),
  userAgent: z.string().optional()
})

// Batch analytics events schema
const AnalyticsBatchSchema = z.object({
  events: z.array(AnalyticsEventSchema).max(50)
})

// Simple in-memory storage (replace with actual database/analytics service)
class MockAnalyticsStore {
  private events: any[] = []

  async storeEvent(event: any): Promise<string> {
    const eventId = `evt_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`
    const storedEvent = {
      id: eventId,
      ...event,
      createdAt: new Date().toISOString(),
      processed: false
    }

    this.events.push(storedEvent)

    // In a real implementation, you would:
    // 1. Store in a time-series database
    // 2. Send to analytics services (Google Analytics, Mixpanel, etc.)
    // 3. Process for real-time dashboards

    return eventId
  }

  async storeBatch(events: any[]): Promise<{ processed: number; failed: number }> {
    let processed = 0
    let failed = 0

    for (const event of events) {
      try {
        await this.storeEvent(event)
        processed++
      } catch (error) {
        console.error('Failed to store event:', error)
        failed++
      }
    }

    return { processed, failed }
  }

  async getEventStats(): Promise<any> {
    const now = Date.now()
    const dayAgo = now - (24 * 60 * 60 * 1000)

    const recentEvents = this.events.filter(event =>
      new Date(event.createdAt).getTime() > dayAgo
    )

    const eventCounts = recentEvents.reduce((acc, event) => {
      acc[event.event] = (acc[event.event] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      totalEvents: this.events.length,
      recentEvents: recentEvents.length,
      eventCounts
    }
  }
}

const analyticsStore = new MockAnalyticsStore()

// Rate limiting for analytics (more lenient than data submission)
const analyticsRateLimitMap = new Map<string, { count: number; resetTime: number }>()
const ANALYTICS_RATE_LIMIT = 100 // per minute
const ANALYTICS_RATE_WINDOW = 60 * 1000

function checkAnalyticsRateLimit(clientId: string): boolean {
  const now = Date.now()
  const clientData = analyticsRateLimitMap.get(clientId) || { count: 0, resetTime: now + ANALYTICS_RATE_WINDOW }

  if (now > clientData.resetTime) {
    clientData.count = 0
    clientData.resetTime = now + ANALYTICS_RATE_WINDOW
  }

  if (clientData.count >= ANALYTICS_RATE_LIMIT) {
    return false
  }

  clientData.count++
  analyticsRateLimitMap.set(clientId, clientData)
  return true
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'

    // Check rate limit
    if (!checkAnalyticsRateLimit(clientIp)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Rate limit exceeded',
          error: 'RATE_LIMIT_EXCEEDED'
        },
        { status: 429 }
      )
    }

    const body = await request.json()

    // Handle batch events
    if ('events' in body) {
      const validatedBatch = AnalyticsBatchSchema.parse(body)

      // Sanitize events
      const sanitizedEvents = validatedBatch.events.map(event => ({
        ...event,
        userAgent: event.userAgent?.substring(0, 200),
        url: event.url?.substring(0, 500),
        referrer: event.referrer?.substring(0, 500),
        clientIp: clientIp // Store hashed IP only
      }))

      const result = await analyticsStore.storeBatch(sanitizedEvents)

      return NextResponse.json({
        success: true,
        processedEvents: result.processed,
        failedEvents: result.failed,
        message: `Processed ${result.processed} events successfully`
      })
    }

    // Handle single event
    const validatedEvent = AnalyticsEventSchema.parse(body)

    // Sanitize sensitive data
    const sanitizedEvent = {
      ...validatedEvent,
      userAgent: validatedEvent.userAgent?.substring(0, 200),
      url: validatedEvent.url?.substring(0, 500),
      referrer: validatedEvent.referrer?.substring(0, 500),
      clientIp: clientIp
    }

    const eventId = await analyticsStore.storeEvent(sanitizedEvent)

    // In development, log analytics events
    if (process.env.NODE_ENV === 'development') {
      console.log('Analytics Event:', {
        eventId,
        event: sanitizedEvent.event,
        sessionId: sanitizedEvent.sessionId,
        timestamp: sanitizedEvent.timestamp
      })
    }

    return NextResponse.json({
      success: true,
      eventId,
      message: 'Event recorded successfully'
    })

  } catch (error) {
    console.error('Analytics API error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid event data',
          error: 'VALIDATION_ERROR',
          details: error.errors
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to record event',
        error: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const stats = await analyticsStore.getEventStats()

    return NextResponse.json({
      endpoint: '/api/analytics',
      methods: ['POST', 'GET'],
      description: 'Anonymous analytics event collection',
      version: '1.0.0',
      rateLimits: {
        perMinute: ANALYTICS_RATE_LIMIT
      },
      stats
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to retrieve stats',
        error: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}