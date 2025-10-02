import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

// Validation schema for benchmark sample data
const BenchmarkSampleSchema = z.object({
  metrics: z.object({
    fps: z.number().positive(),
    frameTime: z.number().positive(),
    fpsMin: z.number().min(0),
    fpsMax: z.number().positive(),
    duration: z.number().positive(),
    stability: z.number().min(0).max(100)
  }),
  config: z.object({
    kernelIterations: z.number().int().min(1).max(15),
    stepSize: z.number().positive(),
    resolutionScale: z.number().positive(),
    zoom: z.number().positive(),
    presetName: z.string().optional()
  }),
  system: z.object({
    gpu: z.string(),
    userAgent: z.string(),
    screen: z.object({
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      pixelRatio: z.number().positive()
    }),
    webgl: z.object({
      version: z.string(),
      vendor: z.string().optional(),
      renderer: z.string().optional(),
      maxTextureSize: z.number().int().optional(),
      extensions: z.array(z.string()).optional()
    }),
    timestamp: z.string()
  }),
  notes: z.string().optional(),
  sessionId: z.string().optional()
})

interface SampleStats {
  similarSamples: number
  percentileRank: number
}

// Simulate database operations (replace with actual database)
class MockDatabase {
  private samples: any[] = []

  async insertSample(data: any): Promise<string> {
    const sampleId = `sample_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`
    const sample = {
      id: sampleId,
      ...data,
      createdAt: new Date().toISOString(),
      ipHash: 'hashed_ip' // In real implementation, hash the client IP
    }

    this.samples.push(sample)
    return sampleId
  }

  async getSampleStats(gpu: string, fps: number): Promise<SampleStats> {
    // Filter similar GPU samples
    const similarGpuSamples = this.samples.filter(sample =>
      this.normalizeGpuName(sample.system.gpu) === this.normalizeGpuName(gpu)
    )

    // Calculate percentile rank
    const fasterSamples = similarGpuSamples.filter(sample => sample.metrics.fps > fps)
    const percentileRank = similarGpuSamples.length > 0
      ? Math.round((fasterSamples.length / similarGpuSamples.length) * 100)
      : 0

    return {
      similarSamples: similarGpuSamples.length,
      percentileRank
    }
  }

  private normalizeGpuName(gpu: string): string {
    return gpu
      .replace(/\s*Direct3D.*$/i, '')
      .replace(/\s*OpenGL.*$/i, '')
      .replace(/\s*\(.*\).*$/i, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  }
}

const mockDb = new MockDatabase()

// Rate limiting (simple in-memory implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT_PER_MINUTE = 10
const RATE_LIMIT_WINDOW = 60 * 1000 // 1 minute

function checkRateLimit(clientId: string): boolean {
  const now = Date.now()
  const clientData = rateLimitMap.get(clientId) || { count: 0, resetTime: now + RATE_LIMIT_WINDOW }

  if (now > clientData.resetTime) {
    clientData.count = 0
    clientData.resetTime = now + RATE_LIMIT_WINDOW
  }

  if (clientData.count >= RATE_LIMIT_PER_MINUTE) {
    return false
  }

  clientData.count++
  rateLimitMap.set(clientId, clientData)
  return true
}

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting (simplified)
    const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'

    // Check rate limit
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Rate limit exceeded. Please try again later.',
          error: 'RATE_LIMIT_EXCEEDED'
        },
        { status: 429 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const validatedData = BenchmarkSampleSchema.parse(body)

    // Additional server-side validation
    if (validatedData.metrics.fps > 1000 || validatedData.metrics.fps < 0.1) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid FPS value',
          error: 'INVALID_DATA'
        },
        { status: 400 }
      )
    }

    // Sanitize user agent for privacy
    const sanitizedData = {
      ...validatedData,
      system: {
        ...validatedData.system,
        userAgent: validatedData.system.userAgent.substring(0, 200) // Truncate
      }
    }

    // Store in database
    const sampleId = await mockDb.insertSample(sanitizedData)

    // Calculate statistics for response
    const stats = await mockDb.getSampleStats(
      sanitizedData.system.gpu,
      sanitizedData.metrics.fps
    )

    // Log for monitoring (remove in production or use proper logging)
    console.log('Benchmark sample received:', {
      sampleId,
      gpu: sanitizedData.system.gpu.substring(0, 50),
      fps: sanitizedData.metrics.fps,
      preset: sanitizedData.config.presetName
    })

    // Return success response
    return NextResponse.json({
      success: true,
      sampleId,
      message: 'Sample submitted successfully',
      timestamp: new Date().toISOString(),
      similarSamples: stats.similarSamples,
      percentileRank: stats.percentileRank
    })

  } catch (error) {
    console.error('Error processing benchmark sample:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid data format',
          error: 'VALIDATION_ERROR',
          details: error.errors
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  // Return basic API info
  return NextResponse.json({
    endpoint: '/api/samples',
    methods: ['POST'],
    description: 'Submit anonymous GPU benchmark samples',
    version: '1.0.0',
    rateLimits: {
      perMinute: RATE_LIMIT_PER_MINUTE,
      perDay: RATE_LIMIT_PER_MINUTE * 60 * 24
    }
  })
}