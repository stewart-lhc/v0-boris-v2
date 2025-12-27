import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db/prisma'
import crypto from 'crypto'
import { normalizeGpuName, getGpuTier, validateGpuName, isGpuNameSuspicious } from '@/lib/utils/gpu-utils'
import { normalizeGpuNameWithFallback } from '@/lib/utils/enhanced-gpu-utils'
import { isPresetRelevantForTier, type GpuTier } from '@/lib/config/preset-tier-mapping'

// Validation schema for benchmark sample data (MVP1 PRD-compliant)
const BenchmarkSampleSchema = z.object({
  // Graphics environment (PRD lines 247-258)
  env: z.object({
    api: z.enum(['webgl2', 'webgpu']),
    adapterName: z.string().optional(),
    backend: z.string().optional(),
    browser: z.string().optional(),
    os: z.string().optional(),
    wgpu: z.object({
      features: z.array(z.string()).optional(),
      limits: z.record(z.number()).optional(),
      adapterInfo: z.object({
        vendor: z.string().optional(),
        architecture: z.string().optional(),
        device: z.string().optional(),
        description: z.string().optional()
      }).optional()
    }).optional(),
    gl: z.object({
      extensions: z.array(z.string()).optional(),
      unmaskedVendor: z.string().optional(),
      unmaskedRenderer: z.string().optional(),
      vendor: z.string().optional(),
      renderer: z.string().optional()
    }).optional()
  }).optional(),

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
  sessionId: z.string().optional()
})

interface SampleStats {
  similarSamples: number
  percentileRank: number
}

/**
 * Hash IP address for privacy-safe rate limiting
 */
function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip + process.env.IP_SALT || 'default-salt').digest('hex')
}

/**
 * Insert sample into database
 */
async function insertSample(data: z.infer<typeof BenchmarkSampleSchema>, ipHash: string): Promise<string> {
  const env = (data.env || {}) as any

  // Clean GPU names before storing using enhanced normalization
  const cleanedAdapterName = env.adapterName ? normalizeGpuNameWithFallback(env.adapterName, {
    gpu: data.system.gpu,
    glUnmaskedRenderer: env.gl?.unmaskedRenderer,
    glRenderer: env.gl?.renderer,
    wgpuAdapterDescription: env.wgpu?.adapterInfo?.description,
    webglRenderer: data.system.webgl?.renderer
  }) : null

  const cleanedGpu = normalizeGpuNameWithFallback(data.system.gpu, {
    gpu: data.system.gpu,
    glUnmaskedRenderer: env.gl?.unmaskedRenderer,
    glRenderer: env.gl?.renderer,
    wgpuAdapterDescription: env.wgpu?.adapterInfo?.description,
    webglRenderer: data.system.webgl?.renderer
  })

  // Calculate GPU tier and preset relevance for fair leaderboard filtering
  const gpuNameForTier = cleanedAdapterName || cleanedGpu
  const detectedTier = getGpuTier(gpuNameForTier) as GpuTier
  const isRelevantForPreset = isPresetRelevantForTier(data.config.presetName, detectedTier)

  const sample = await prisma.sample.create({
    data: {
      // Graphics environment (PRD-aligned)
      api: env.api,
      adapterName: cleanedAdapterName,
      backend: env.backend,
      browserName: env.browser?.split(' ')[0],
      browserVersion: env.browser?.split(' ')[1],
      os: env.os,
      wgpuFeatures: env.wgpu?.features || null,
      wgpuLimits: env.wgpu?.limits || null,
      glExtensions: env.gl?.extensions || null,

      // WebGPU Adapter Info Details (NEW)
      wgpuAdapterVendor: env.wgpu?.adapterInfo?.vendor || null,
      wgpuAdapterArchitecture: env.wgpu?.adapterInfo?.architecture || null,
      wgpuAdapterDevice: env.wgpu?.adapterInfo?.device || null,
      wgpuAdapterDescription: env.wgpu?.adapterInfo?.description || null,

      // WebGL Detailed Info (NEW)
      glUnmaskedVendor: env.gl?.unmaskedVendor || null,
      glUnmaskedRenderer: env.gl?.unmaskedRenderer || null,
      glVendor: env.gl?.vendor || null,
      glRenderer: env.gl?.renderer || null,

      // Metrics
      fps: data.metrics.fps,
      frameTime: data.metrics.frameTime,
      fpsMin: data.metrics.fpsMin,
      fpsMax: data.metrics.fpsMax,
      duration: data.metrics.duration,
      stability: data.metrics.stability,

      // Config
      kernelIterations: data.config.kernelIterations,
      stepSize: data.config.stepSize,
      resolutionScale: data.config.resolutionScale,
      zoom: data.config.zoom,
      presetName: data.config.presetName,

      // Legacy system info
      gpu: cleanedGpu,
      userAgent: data.system.userAgent.substring(0, 200),
      screenWidth: data.system.screen.width,
      screenHeight: data.system.screen.height,
      pixelRatio: data.system.screen.pixelRatio,
      webglVersion: data.system.webgl.version,
      webglVendor: data.system.webgl.vendor,
      webglRenderer: data.system.webgl.renderer,
      maxTextureSize: data.system.webgl.maxTextureSize,

      // Privacy & analytics
      ipHash,
      sessionId: data.sessionId,

      // GPU tier & fair competition
      detectedTier,
      isRelevantForPreset
    }
  })

  return sample.id
}

/**
 * Get statistics for similar samples
 */
async function getSampleStats(adapterName: string | undefined, gpu: string, fps: number): Promise<SampleStats> {
  const normalizedGpu = normalizeGpuName(gpu)
  const normalizedAdapter = adapterName ? normalizeGpuName(adapterName) : normalizedGpu

  // Query similar samples (by adapter name or GPU)
  const similarSamples = await prisma.sample.findMany({
    where: {
      OR: [
        { adapterName: { contains: normalizedAdapter, mode: 'insensitive' } },
        { gpu: { contains: normalizedGpu, mode: 'insensitive' } }
      ]
    },
    select: {
      fps: true
    }
  })

  // Calculate percentile rank
  const fasterSamples = similarSamples.filter(sample => sample.fps > fps)
  const percentileRank = similarSamples.length > 0
    ? Math.round((1 - fasterSamples.length / similarSamples.length) * 100)
    : 50

  return {
    similarSamples: similarSamples.length,
    percentileRank
  }
}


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
    // Get client IP for rate limiting
    const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    const ipHash = hashIp(clientIp)

    // Check rate limit
    if (!checkRateLimit(ipHash)) {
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

    // GPU name validation - prevent spam/advertising injection
    const gpuSources = [
      validatedData.env?.adapterName,
      validatedData.system.gpu,
      validatedData.env?.gl?.unmaskedRenderer,
      validatedData.env?.gl?.renderer,
      validatedData.system.webgl?.renderer
    ].filter(Boolean) as string[]

    // Validate all GPU-related fields
    for (const gpuName of gpuSources) {
      const validation = validateGpuName(gpuName)
      if (!validation.isValid) {
        console.warn('🚫 Rejected GPU submission:', {
          gpuName: gpuName.substring(0, 100),
          reason: validation.reason,
          ip: ipHash.substring(0, 8) + '...'
        })
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid GPU name detected',
            error: 'INVALID_GPU_NAME'
          },
          { status: 400 }
        )
      }
    }

    // Check for suspicious GPU names (log but don't reject)
    const primaryGpu = validatedData.env?.adapterName || validatedData.system.gpu
    const suspicionCheck = isGpuNameSuspicious(primaryGpu)
    if (suspicionCheck.isSuspicious && suspicionCheck.suspicionLevel === 'high') {
      console.warn('⚠️ Suspicious GPU submission:', {
        gpu: primaryGpu.substring(0, 100),
        level: suspicionCheck.suspicionLevel,
        reasons: suspicionCheck.reasons,
        ip: ipHash.substring(0, 8) + '...'
      })
    }

    // Check if database is available (dev environment without DATABASE_URL)
    const isDatabaseAvailable = !!process.env.DATABASE_URL
    let sampleId = 'dev-' + Date.now()
    let stats = { similarSamples: 0, percentileRank: 50 }

    if (isDatabaseAvailable) {
      // Store in database (with Prisma)
      sampleId = await insertSample(validatedData, ipHash)

      // Calculate statistics for response
      stats = await getSampleStats(
        validatedData.env?.adapterName,
        validatedData.system.gpu,
        validatedData.metrics.fps
      )
    } else {
      // Development mode: log data without database
      console.warn('⚠️  DATABASE_URL not configured - running in dev mode without persistence')
    }

    // Log for monitoring
    console.log('Benchmark sample received:', {
      sampleId,
      api: validatedData.env?.api,
      adapter: validatedData.env?.adapterName?.substring(0, 50),
      backend: validatedData.env?.backend,
      gpu: validatedData.system.gpu.substring(0, 50),
      fps: validatedData.metrics.fps,
      preset: validatedData.config.presetName
    })

    // Return success response
    return NextResponse.json({
      success: true,
      sampleId,
      message: isDatabaseAvailable
        ? 'Sample submitted successfully'
        : 'Sample validated (dev mode - not persisted)',
      timestamp: new Date().toISOString(),
      devMode: !isDatabaseAvailable,
      stats: {
        similarSamples: stats.similarSamples,
        percentileRank: stats.percentileRank
      }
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