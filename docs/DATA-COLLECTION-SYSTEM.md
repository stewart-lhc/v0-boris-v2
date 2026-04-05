# Data Collection and Export System

This document describes the comprehensive data collection and export functionality implemented for the Volume Shader GPU Benchmark.

## Overview

The system provides anonymous data collection, privacy-first analytics, and flexible export options for GPU benchmark results. All data collection follows strict privacy guidelines with no personal identifiers stored.

## Components

### 1. Export Utilities (`lib/utils/export.ts`)

**Core Functions:**
- `exportToCSV(data: AdapterSnapshot)` - Convert benchmark data to CSV format
- `exportToJSON(data: AdapterSnapshot)` - Export data as formatted JSON
- `createBenchmarkSnapshot()` - Create complete data snapshot
- `collectSystemInfo()` - Gather anonymous system information
- `downloadFile()` - Client-side file download functionality

**Data Types:**
```typescript
interface AdapterSnapshot {
  id: string                    // Unique benchmark ID
  metrics: BenchmarkMetrics     // Performance data
  config: RenderConfig          // Test settings
  system: SystemInfo           // Anonymous system info
  notes?: string               // Optional user notes
}
```

**Features:**
- Nested object flattening for CSV export
- Privacy-safe system information collection
- Automatic file naming with timestamps
- Data validation and sanitization

### 2. Analytics System (`lib/utils/analytics.ts`)

**Event Tracking Functions:**
- `trackGraphicsApiDefault(api)` - Track WebGL initialization
- `trackGraphicsApiSwitch(from, to)` - Track API changes
- `trackGraphicsApiFallback(reason)` - Track fallback scenarios
- `trackBenchmarkStart/Complete()` - Track benchmark lifecycle
- `trackEnvSubmit(success, data)` - Track data submission
- `trackPresetSelection()` - Track user interactions

**Features:**
- Anonymous session tracking
- Multiple analytics provider support
- Event batching for performance
- Privacy-first data collection
- Rate limiting and validation

### 3. API Endpoints

#### POST `/api/samples`
Submit anonymous benchmark data to community database.

**Request Format:**
```json
{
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
  "system": { /* anonymous system info */ }
}
```

#### POST `/api/analytics`
Single analytics event submission.

#### POST `/api/analytics/batch`
Batch analytics events for improved performance.

## Integration with GPU Test Page

The main GPU benchmark page (`app/gpu-test/page.tsx`) has been enhanced with:

### New UI Components
- **CSV Export Button** - Download results as CSV file
- **JSON Export Button** - Download complete data as JSON
- **Submit Data Button** - Anonymously contribute to community database
- **Privacy Notice Section** - Transparent data collection policy

### Analytics Integration
- Automatic WebGL capability detection
- Benchmark lifecycle tracking
- User interaction monitoring
- Performance metric analysis

### Data Collection
- Real-time benchmark snapshots
- Stability score calculation
- Session duration tracking
- Anonymous system profiling

## Privacy and Security

### Data We Collect (Anonymous Only)
✅ GPU model names and WebGL capabilities
✅ Performance metrics (FPS, frame timing)
✅ Test configuration settings
✅ Screen resolution and browser version
✅ Benchmark timestamps

### Data We Never Collect
❌ Personal identifiers or user accounts
❌ IP addresses or precise location data
❌ Browser history or tracking cookies
❌ System serial numbers or unique hardware IDs
❌ Any personally identifiable information

### Security Measures
- Server-side input validation with Zod schemas
- Rate limiting on all endpoints (100 req/min for data, 1000/day)
- User agent truncation to prevent fingerprinting
- IP hashing for rate limiting only
- No persistent user tracking

## Usage Examples

### Export Data Locally
```typescript
// Create benchmark snapshot
const snapshot = createBenchmarkSnapshot(metrics, config, systemInfo)

// Export as CSV
exportBenchmarkCSV(snapshot)

// Export as JSON
exportBenchmarkJSON(snapshot)
```

### Track Analytics Events
```typescript
// Track benchmark start
trackBenchmarkStart({
  kernelIterations: 5,
  stepSize: 0.002,
  presetName: "Balanced"
})

// Track completion
trackBenchmarkComplete({
  fps: 45.2,
  stability: 85.4,
  duration: 30
})

// Track data export
trackExportAction('csv')
```

### Submit to Community Database
```typescript
const response = await fetch('/api/samples', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(snapshot)
})

const result = await response.json()
console.log('Sample ID:', result.sampleId)
```

## Database Schema

### `benchmark_samples` Table
```sql
CREATE TABLE benchmark_samples (
    id VARCHAR(50) PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Performance metrics
    fps DECIMAL(5,2) NOT NULL,
    frame_time DECIMAL(6,3) NOT NULL,
    fps_min DECIMAL(5,2) NOT NULL,
    fps_max DECIMAL(5,2) NOT NULL,
    duration INT NOT NULL,
    stability DECIMAL(5,2) NOT NULL,

    -- Configuration
    kernel_iterations INT NOT NULL,
    step_size DECIMAL(10,8) NOT NULL,
    resolution_scale DECIMAL(4,2) NOT NULL,
    zoom DECIMAL(4,2) NOT NULL,
    preset_name VARCHAR(50),

    -- Anonymous system info
    gpu VARCHAR(200) NOT NULL,
    user_agent TEXT,
    screen_width INT,
    screen_height INT,
    webgl_version VARCHAR(50),

    -- Indexes for queries
    INDEX idx_gpu (gpu),
    INDEX idx_fps (fps),
    INDEX idx_created_at (created_at)
);
```

## Development and Testing

### Environment Setup
1. Ensure Zod is installed: `npm install zod` (already in package.json)
2. Start development server: `pnpm dev`
3. Test API endpoints at `http://localhost:3000/api/samples`

### Testing Analytics
Analytics events are logged in development mode:
```bash
# Console output example
Analytics Event: {
  event: "benchmark_complete",
  sessionId: "vs_1234567890_abcdef",
  properties: { fps: 45.2, stability: 85.4 }
}
```

### API Testing
```bash
# Test samples endpoint
curl -X POST http://localhost:3000/api/samples \
  -H "Content-Type: application/json" \
  -d '{"metrics":{"fps":45.2,"frameTime":22.1,...}}'

# Test analytics endpoint
curl -X POST http://localhost:3000/api/analytics \
  -H "Content-Type: application/json" \
  -d '{"event":"benchmark_start","timestamp":"2024-09-29T10:30:00.000Z"}'
```

## Future Enhancements

1. **Real Database Integration**
   - Replace mock storage with PostgreSQL/MongoDB
   - Implement proper connection pooling
   - Add data retention policies

2. **Advanced Analytics**
   - Real-time performance dashboards
   - GPU compatibility matrices
   - Performance trend analysis
   - Community leaderboards

3. **Enhanced Privacy**
   - Differential privacy implementation
   - Advanced anonymization techniques
   - GDPR compliance features
   - User data deletion requests

4. **Performance Optimizations**
   - Event batching improvements
   - CDN integration for static aggregations
   - Caching layer for statistics
   - Background processing queues

## Monitoring and Maintenance

### Key Metrics to Monitor
- Data submission success rate
- API response times
- Analytics event processing
- Rate limiting effectiveness
- Database query performance

### Regular Maintenance Tasks
- Clean up old analytics events (>90 days)
- Update GPU name normalization rules
- Monitor for new browser/WebGL capabilities
- Review and update privacy policies
- Performance optimization reviews

This comprehensive system provides a solid foundation for collecting valuable GPU performance data while maintaining strict privacy standards and offering flexible export options for users.