# Volume Shader Benchmark API Specification

This document outlines the REST API endpoints for collecting anonymous benchmark data from the Volume Shader GPU performance test.

## Base URL
```
https://your-domain.com/api
```

## Authentication
All endpoints accept anonymous data collection. No authentication required.

## Rate Limiting
- 100 requests per minute per IP
- 1000 requests per day per IP
- Burst limit: 10 requests per 10 seconds

## Data Privacy
- All data collection is anonymous
- No personal identifiers stored
- GPU information limited to model names
- User agents truncated for privacy
- No tracking cookies used

---

## Endpoints

### POST /api/samples
Submit anonymous benchmark sample data.

#### Request Body
```typescript
interface BenchmarkSampleRequest {
  // Benchmark performance metrics
  metrics: {
    fps: number           // Average frames per second
    frameTime: number     // Frame render time in milliseconds
    fpsMin: number        // Minimum FPS during test
    fpsMax: number        // Maximum FPS during test
    duration: number      // Test duration in seconds
    stability: number     // Stability score (0-100)
  }

  // Test configuration
  config: {
    kernelIterations: number    // Shader kernel iterations (1-15)
    stepSize: number           // Ray marching step size
    resolutionScale: number    // Resolution multiplier
    zoom: number              // Camera zoom level
    presetName?: string       // Preset used ("Ultra Low", "Low", etc.)
  }

  // Anonymous system information
  system: {
    gpu: string                    // GPU model name
    userAgent: string             // Browser user agent (truncated)
    screen: {
      width: number               // Screen width in pixels
      height: number              // Screen height in pixels
      pixelRatio: number          // Device pixel ratio
    }
    webgl: {
      version: string             // WebGL version
      vendor?: string             // WebGL vendor
      renderer?: string           // WebGL renderer
      maxTextureSize?: number     // Max texture size supported
      extensions?: string[]       // Supported extensions (filtered)
    }
    timestamp: string             // ISO timestamp
  }

  // Optional metadata
  notes?: string                  // User notes
  sessionId?: string             // Anonymous session identifier
}
```

#### Response
```typescript
interface BenchmarkSampleResponse {
  success: boolean
  sampleId: string        // Generated sample ID
  message: string
  timestamp: string

  // Optional analytics data
  similarSamples?: number  // Count of similar GPU samples
  percentileRank?: number  // Performance percentile (0-100)
}
```

#### Example Request
```bash
curl -X POST https://your-domain.com/api/samples \
  -H "Content-Type: application/json" \
  -d '{
    "metrics": {
      "fps": 45.2,
      "frameTime": 22.1,
      "fpsMin": 38.5,
      "fpsMax": 52.3,
      "duration": 30,
      "stability": 85.4
    },
    "config": {
      "kernelIterations": 5,
      "stepSize": 0.002,
      "resolutionScale": 0.95,
      "zoom": 1.6,
      "presetName": "Balanced"
    },
    "system": {
      "gpu": "NVIDIA GeForce RTX 3070",
      "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...",
      "screen": {
        "width": 1920,
        "height": 1080,
        "pixelRatio": 1
      },
      "webgl": {
        "version": "WebGL 2.0",
        "vendor": "Google Inc. (NVIDIA)",
        "renderer": "ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0, D3D11)",
        "maxTextureSize": 16384,
        "extensions": ["WEBGL_debug_renderer_info", "OES_texture_float", "EXT_color_buffer_float"]
      },
      "timestamp": "2024-09-29T10:30:00.000Z"
    },
    "notes": "Test with Chrome browser, high settings"
  }'
```

#### Example Response
```json
{
  "success": true,
  "sampleId": "sample_1k2j3h4g5f6d7s8a9",
  "message": "Sample submitted successfully",
  "timestamp": "2024-09-29T10:30:01.234Z",
  "similarSamples": 1247,
  "percentileRank": 78.5
}
```

---

### POST /api/analytics
Submit individual analytics events.

#### Request Body
```typescript
interface AnalyticsEventRequest {
  event: string           // Event name
  timestamp: string       // ISO timestamp
  sessionId?: string      // Anonymous session ID
  properties?: Record<string, any>  // Event properties

  // Additional metadata
  url?: string           // Page URL
  referrer?: string      // Referrer URL
  userAgent?: string     // User agent (truncated)
}
```

#### Response
```typescript
interface AnalyticsEventResponse {
  success: boolean
  eventId: string
  message: string
}
```

---

### POST /api/analytics/batch
Submit multiple analytics events in a single request.

#### Request Body
```typescript
interface AnalyticsBatchRequest {
  events: AnalyticsEventRequest[]  // Array of events (max 50)
}
```

#### Response
```typescript
interface AnalyticsBatchResponse {
  success: boolean
  processedEvents: number
  failedEvents: number
  message: string
}
```

---

### GET /api/samples/stats
Get anonymous aggregated statistics.

#### Query Parameters
- `gpu` (optional): Filter by GPU model
- `preset` (optional): Filter by preset name
- `timeframe` (optional): "1d", "7d", "30d", "all" (default: "30d")

#### Response
```typescript
interface SampleStatsResponse {
  success: boolean
  stats: {
    totalSamples: number
    avgFps: number
    medianFps: number
    topGpus: Array<{
      gpu: string
      avgFps: number
      sampleCount: number
    }>
    performanceDistribution: {
      high: number      // >60 FPS samples
      medium: number    // 30-60 FPS samples
      low: number       // <30 FPS samples
    }
  }
  timeframe: string
  generatedAt: string
}
```

---

## Database Schema Recommendations

### Table: `benchmark_samples`
```sql
CREATE TABLE benchmark_samples (
    id VARCHAR(50) PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Performance metrics
    fps DECIMAL(5,2) NOT NULL,
    frame_time DECIMAL(6,3) NOT NULL,
    fps_min DECIMAL(5,2) NOT NULL,
    fps_max DECIMAL(5,2) NOT NULL,
    duration INT NOT NULL,
    stability DECIMAL(5,2) NOT NULL,

    -- Test configuration
    kernel_iterations INT NOT NULL,
    step_size DECIMAL(10,8) NOT NULL,
    resolution_scale DECIMAL(4,2) NOT NULL,
    zoom DECIMAL(4,2) NOT NULL,
    preset_name VARCHAR(50),

    -- System information (anonymized)
    gpu VARCHAR(200) NOT NULL,
    user_agent TEXT,
    screen_width INT,
    screen_height INT,
    pixel_ratio DECIMAL(3,2),
    webgl_version VARCHAR(50),
    webgl_vendor VARCHAR(200),
    webgl_renderer VARCHAR(200),
    max_texture_size INT,
    webgl_extensions TEXT, -- JSON array

    -- Metadata
    notes TEXT,
    session_id VARCHAR(50),
    ip_hash VARCHAR(64), -- Hashed IP for rate limiting

    -- Indexes
    INDEX idx_gpu (gpu),
    INDEX idx_preset (preset_name),
    INDEX idx_created_at (created_at),
    INDEX idx_fps (fps),
    INDEX idx_session (session_id)
);
```

### Table: `analytics_events`
```sql
CREATE TABLE analytics_events (
    id VARCHAR(50) PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    event_name VARCHAR(100) NOT NULL,
    session_id VARCHAR(50),
    properties JSON,

    -- Request metadata
    url VARCHAR(500),
    referrer VARCHAR(500),
    user_agent TEXT,
    ip_hash VARCHAR(64),

    -- Indexes
    INDEX idx_event_name (event_name),
    INDEX idx_session_id (session_id),
    INDEX idx_created_at (created_at)
);
```

### Table: `gpu_performance_cache`
```sql
CREATE TABLE gpu_performance_cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    gpu VARCHAR(200) UNIQUE NOT NULL,

    -- Aggregated metrics
    sample_count INT DEFAULT 0,
    avg_fps DECIMAL(6,2),
    median_fps DECIMAL(6,2),
    p95_fps DECIMAL(6,2),
    avg_stability DECIMAL(5,2),

    -- Cache metadata
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_gpu (gpu),
    INDEX idx_avg_fps (avg_fps)
);
```

---

## Implementation Notes

### Data Processing Pipeline
1. **Validation**: Validate incoming data against schema
2. **Sanitization**: Clean and normalize GPU names, user agents
3. **Rate Limiting**: Check IP-based rate limits
4. **Storage**: Store in primary database
5. **Analytics**: Update aggregated statistics
6. **Response**: Return confirmation with optional insights

### GPU Name Normalization
```typescript
function normalizeGpuName(gpu: string): string {
  return gpu
    .replace(/\s*Direct3D.*$/i, '') // Remove DirectX suffixes
    .replace(/\s*OpenGL.*$/i, '')   // Remove OpenGL suffixes
    .replace(/\s+/g, ' ')           // Normalize whitespace
    .trim()
}
```

### Privacy Protections
- Hash IP addresses for rate limiting only
- Truncate user agents to prevent fingerprinting
- Remove personally identifiable information
- Aggregate data before public API exposure
- Implement data retention policies (e.g., 1 year)

### Performance Optimizations
- Use database indexes on commonly queried fields
- Cache aggregated statistics
- Implement connection pooling
- Use batch inserts for analytics events
- Consider CDN for static aggregated data

### Error Handling
- Return appropriate HTTP status codes
- Include descriptive error messages
- Log errors for monitoring
- Implement graceful degradation
- Handle malformed requests safely