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
  events: z.array(AnalyticsEventSchema).min(1).max(50)
})

// Simple analytics processor
class BatchAnalyticsProcessor {
  async processBatch(events: any[]): Promise<{ processed: number; failed: number; errors: string[] }> {
    let processed = 0
    let failed = 0
    const errors: string[] = []

    for (const event of events) {
      try {
        // Process each event
        await this.processEvent(event)
        processed++
      } catch (error) {
        failed++
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        errors.push(`Event ${event.event}: ${errorMessage}`)
      }
    }

    return { processed, failed, errors }
  }

  private async processEvent(event: any): Promise<void> {
    // In a real implementation, you would:
    // 1. Store in analytics database
    // 2. Send to third-party analytics services
    // 3. Update real-time dashboards
    // 4. Trigger alerts or webhooks

    // For demo purposes, just log important events
    if (this.isImportantEvent(event.event)) {
      console.log('Important Analytics Event:', {
        event: event.event,
        sessionId: event.sessionId,
        timestamp: event.timestamp,
        properties: event.properties
      })
    }

    // Simulate async processing
    await new Promise(resolve => setTimeout(resolve, 1))
  }

  private isImportantEvent(eventName: string): boolean {
    const importantEvents = [
      'benchmark_complete',
      'env_submit',
      'graphics_api_fallback',
      'export_results'
    ]
    return importantEvents.includes(eventName)
  }
}

const batchProcessor = new BatchAnalyticsProcessor()

// Rate limiting for batch requests
const batchRateLimitMap = new Map<string, { count: number; resetTime: number }>()
const BATCH_RATE_LIMIT = 20 // batches per minute
const BATCH_RATE_WINDOW = 60 * 1000

function checkBatchRateLimit(clientId: string): boolean {
  const now = Date.now()
  const clientData = batchRateLimitMap.get(clientId) || { count: 0, resetTime: now + BATCH_RATE_WINDOW }

  if (now > clientData.resetTime) {
    clientData.count = 0
    clientData.resetTime = now + BATCH_RATE_WINDOW
  }

  if (clientData.count >= BATCH_RATE_LIMIT) {
    return false
  }

  clientData.count++
  batchRateLimitMap.set(clientId, clientData)
  return true
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'

    // Check rate limit for batch requests
    if (!checkBatchRateLimit(clientIp)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Batch rate limit exceeded. Please reduce the frequency of batch requests.',
          error: 'BATCH_RATE_LIMIT_EXCEEDED'
        },
        { status: 429 }
      )
    }

    const body = await request.json()
    const validatedBatch = AnalyticsBatchSchema.parse(body)

    // Sanitize all events in the batch
    const sanitizedEvents = validatedBatch.events.map(event => ({
      ...event,
      userAgent: event.userAgent?.substring(0, 200),
      url: event.url?.substring(0, 500),
      referrer: event.referrer?.substring(0, 500),
      clientIp: clientIp, // In production, hash this
      batchTimestamp: new Date().toISOString()
    }))

    // Process the batch
    const result = await batchProcessor.processBatch(sanitizedEvents)

    // Log batch processing results
    console.log('Analytics batch processed:', {
      totalEvents: sanitizedEvents.length,
      processed: result.processed,
      failed: result.failed,
      clientIp: clientIp.substring(0, 10) + '...' // Partial IP for logging
    })

    // Return results
    const response = {
      success: true,
      processedEvents: result.processed,
      failedEvents: result.failed,
      message: `Batch processed: ${result.processed} succeeded, ${result.failed} failed`,
      timestamp: new Date().toISOString()
    }

    // Include errors if any failed (but don't expose sensitive info)
    if (result.failed > 0 && process.env.NODE_ENV === 'development') {
      (response as any).errors = result.errors
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Batch analytics API error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid batch data format',
          error: 'VALIDATION_ERROR',
          details: process.env.NODE_ENV === 'development' ? error.errors : undefined
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to process analytics batch',
        error: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/analytics/batch',
    methods: ['POST'],
    description: 'Batch analytics event submission',
    version: '1.0.0',
    limits: {
      maxEventsPerBatch: 50,
      minEventsPerBatch: 1,
      rateLimitPerMinute: BATCH_RATE_LIMIT
    },
    supportedEvents: [
      'benchmark_start',
      'benchmark_complete',
      'preset_selected',
      'advanced_settings_changed',
      'data_export',
      'env_submit',
      'graphics_api_default',
      'graphics_api_switch',
      'graphics_api_fallback'
    ]
  })
}