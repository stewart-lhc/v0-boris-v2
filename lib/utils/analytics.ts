/**
 * Analytics and Event Tracking for Volume Shader Benchmark
 * Privacy-focused analytics with anonymous data collection
 */

export type ApiType = 'webgl' | 'webgl2' | 'webgpu' | 'fallback'

export interface AnalyticsEvent {
  event: string
  timestamp: string
  sessionId?: string
  properties?: Record<string, any>
}

export interface GraphicsApiEvent extends AnalyticsEvent {
  api: ApiType
  fallbackReason?: string
  previousApi?: ApiType
}

export interface BenchmarkSubmissionEvent extends AnalyticsEvent {
  success: boolean
  dataSize?: number
  errorMessage?: string
  anonymized: boolean
}

/**
 * Generate or retrieve session ID for analytics
 */
let sessionId: string | null = null

export function getSessionId(): string {
  if (!sessionId) {
    sessionId = `vs_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`
  }
  return sessionId
}

/**
 * Create base analytics event
 */
function createBaseEvent(eventName: string, properties?: Record<string, any>): AnalyticsEvent {
  return {
    event: eventName,
    timestamp: new Date().toISOString(),
    sessionId: getSessionId(),
    properties: properties || {}
  }
}

/**
 * Track graphics API default initialization
 */
export function trackGraphicsApiDefault(api: ApiType): void {
  const event: GraphicsApiEvent = {
    ...createBaseEvent('graphics_api_default'),
    api,
    properties: {
      api_type: api,
      support_level: getApiSupportLevel(api)
    }
  }

  sendAnalyticsEvent(event)
}

/**
 * Track graphics API switch (user-initiated or automatic)
 */
export function trackGraphicsApiSwitch(from: ApiType, to: ApiType): void {
  const event: GraphicsApiEvent = {
    ...createBaseEvent('graphics_api_switch'),
    api: to,
    previousApi: from,
    properties: {
      from_api: from,
      to_api: to,
      switch_reason: 'user_selection',
      support_level: getApiSupportLevel(to)
    }
  }

  sendAnalyticsEvent(event)
}

/**
 * Track graphics API fallback (automatic due to failure)
 */
export function trackGraphicsApiFallback(reason: string): void {
  const event: GraphicsApiEvent = {
    ...createBaseEvent('graphics_api_fallback'),
    api: 'fallback',
    fallbackReason: reason,
    properties: {
      fallback_reason: reason,
      browser_info: {
        user_agent: navigator.userAgent.substring(0, 100), // Truncated for privacy
        vendor: navigator.vendor || 'unknown'
      }
    }
  }

  sendAnalyticsEvent(event)
}

/**
 * Track environment/benchmark data submission
 */
export function trackEnvSubmit(success: boolean, data?: any): void {
  const event: BenchmarkSubmissionEvent = {
    ...createBaseEvent('env_submit'),
    success,
    anonymized: true,
    properties: {
      success,
      submission_type: 'anonymous_benchmark'
    }
  }

  if (success && data) {
    event.dataSize = JSON.stringify(data).length
    event.properties = {
      ...event.properties,
      data_size_bytes: event.dataSize,
      has_gpu_info: Boolean(data.system?.gpu),
      has_performance_metrics: Boolean(data.metrics?.fps),
      preset_used: data.config?.presetName || 'custom'
    }
  } else if (!success) {
    event.errorMessage = typeof data === 'string' ? data : 'Unknown error'
    event.properties = {
      ...event.properties,
      error_message: event.errorMessage
    }
  }

  sendAnalyticsEvent(event)
}

/**
 * Track benchmark start/completion events
 */
export function trackBenchmarkStart(config: Record<string, any>): void {
  const event = createBaseEvent('benchmark_start', {
    config: {
      kernel_iterations: config.kernelIterations,
      step_size: config.stepSize,
      resolution_scale: config.resolutionScale,
      preset_name: config.presetName || 'custom'
    },
    gpu_info: config.gpuInfo ? config.gpuInfo.substring(0, 50) : 'unknown' // Truncated for privacy
  })

  sendAnalyticsEvent(event)
}

export function trackBenchmarkComplete(metrics: Record<string, any>): void {
  const event = createBaseEvent('benchmark_complete', {
    performance: {
      avg_fps: Math.round(metrics.fps * 10) / 10,
      frame_time_ms: Math.round(metrics.frameTime * 10) / 10,
      stability_score: Math.round(metrics.stability * 10) / 10,
      duration_seconds: Math.round(metrics.duration)
    },
    quality_tier: classifyPerformance(metrics.fps)
  })

  sendAnalyticsEvent(event)
}

/**
 * Track user interactions
 */
export function trackPresetSelection(presetName: string, index: number): void {
  const event = createBaseEvent('preset_selected', {
    preset_name: presetName,
    preset_index: index,
    action_type: 'preset_change'
  })

  sendAnalyticsEvent(event)
}

export function trackAdvancedSettings(changes: Record<string, any>): void {
  const event = createBaseEvent('advanced_settings_changed', {
    changed_settings: Object.keys(changes),
    setting_values: changes
  })

  sendAnalyticsEvent(event)
}

export function trackExportAction(format: 'csv' | 'json'): void {
  const event = createBaseEvent('data_export', {
    export_format: format,
    action_type: 'export_results'
  })

  sendAnalyticsEvent(event)
}

/**
 * Helper function to determine API support level
 */
function getApiSupportLevel(api: ApiType): string {
  switch (api) {
    case 'webgpu':
      return 'cutting_edge'
    case 'webgl2':
      return 'modern'
    case 'webgl':
      return 'standard'
    case 'fallback':
      return 'limited'
    default:
      return 'unknown'
  }
}

/**
 * Classify performance tier based on FPS
 */
function classifyPerformance(fps: number): string {
  if (fps >= 60) return 'high'
  if (fps >= 30) return 'medium'
  if (fps >= 15) return 'low'
  return 'very_low'
}

/**
 * Send analytics event to tracking system
 * This function handles the actual transmission of events
 */
function sendAnalyticsEvent(event: AnalyticsEvent): void {
  // Console logging for development
  if (process.env.NODE_ENV === 'development') {
    console.log('Analytics Event:', event)
  }

  // Send to multiple analytics providers
  try {
    // 1. Vercel Analytics (if available)
    if (typeof window !== 'undefined' && 'va' in window) {
      (window as any).va('track', event.event, event.properties)
    }

    // 2. Google Analytics 4 (if available)
    if (typeof window !== 'undefined' && 'gtag' in window) {
      (window as any).gtag('event', event.event, {
        event_category: 'volume_shader_benchmark',
        event_label: event.event,
        custom_parameters: event.properties
      })
    }

    // 3. Custom analytics endpoint (for data collection)
    if (shouldSendToCustomEndpoint(event)) {
      sendToCustomEndpoint(event)
    }
  } catch (error) {
    console.warn('Analytics tracking failed:', error)
  }
}

/**
 * Determine if event should be sent to custom analytics endpoint
 */
function shouldSendToCustomEndpoint(event: AnalyticsEvent): boolean {
  // Only send specific events to avoid spam
  const allowedEvents = [
    'env_submit',
    'benchmark_complete',
    'graphics_api_fallback'
  ]

  return allowedEvents.includes(event.event)
}

/**
 * Send event to custom analytics endpoint
 */
async function sendToCustomEndpoint(event: AnalyticsEvent): Promise<void> {
  try {
    // Don't send in development environment
    if (process.env.NODE_ENV === 'development') {
      return
    }

    const response = await fetch('/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...event,
        // Add additional metadata
        url: window.location.pathname,
        referrer: document.referrer || 'direct',
        user_agent: navigator.userAgent.substring(0, 200) // Truncated for privacy
      })
    })

    if (!response.ok) {
      console.warn('Analytics endpoint responded with status:', response.status)
    }
  } catch (error) {
    console.warn('Failed to send analytics to custom endpoint:', error)
  }
}

/**
 * Batch analytics events for efficiency
 */
class AnalyticsBatcher {
  private events: AnalyticsEvent[] = []
  private batchTimeout: NodeJS.Timeout | null = null
  private readonly maxBatchSize = 10
  private readonly batchDelay = 5000 // 5 seconds

  add(event: AnalyticsEvent): void {
    this.events.push(event)

    if (this.events.length >= this.maxBatchSize) {
      this.flush()
    } else if (!this.batchTimeout) {
      this.batchTimeout = setTimeout(() => this.flush(), this.batchDelay)
    }
  }

  private flush(): void {
    if (this.events.length === 0) return

    const batch = [...this.events]
    this.events = []

    if (this.batchTimeout) {
      clearTimeout(this.batchTimeout)
      this.batchTimeout = null
    }

    this.sendBatch(batch)
  }

  private async sendBatch(events: AnalyticsEvent[]): Promise<void> {
    try {
      await fetch('/api/analytics/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ events })
      })
    } catch (error) {
      console.warn('Failed to send analytics batch:', error)
    }
  }
}

// Export singleton batcher instance
export const analyticsBatcher = new AnalyticsBatcher()

/**
 * Add event to batch queue
 */
export function trackBatchedEvent(event: AnalyticsEvent): void {
  analyticsBatcher.add(event)
}