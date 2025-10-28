# GPU Performance Leaderboard - Design Specification

## Overview
A comprehensive GPU performance ranking system that aggregates benchmark data from the `samples` table and provides multi-dimensional filtering and comparison capabilities.

## Data Architecture

### Database Analysis
**Available Fields in `samples` table:**
- **GPU Identification**: `adapterName` (primary), `gpu` (fallback)
- **Graphics API**: `api` ('webgl2' | 'webgpu')
- **Backend**: `backend` (Metal, D3D12, Vulkan, ANGLE-D3D11)
- **Platform**: `os` (Windows, macOS, Linux, etc.)
- **Browser**: `browserName`, `browserVersion`
- **Performance Metrics**: `fps`, `fpsMin`, `fpsMax`, `frameTime`, `stability`
- **Configuration**: `presetName`, `kernelIterations`, `stepSize`, `resolutionScale`

### Data Aggregation Strategy

#### GPU Normalization
```typescript
// Extract vendor from GPU name
function extractVendor(adapterName: string): string {
  if (/nvidia|geforce|rtx|gtx|quadro/i.test(adapterName)) return 'NVIDIA'
  if (/amd|radeon|rx \d{3,4}/i.test(adapterName)) return 'AMD'
  if (/intel|uhd|iris|arc/i.test(adapterName)) return 'Intel'
  if (/apple|m1|m2|m3/i.test(adapterName)) return 'Apple'
  if (/mali|adreno|powervr/i.test(adapterName)) return 'ARM/Mobile'
  return 'Other'
}

// Normalize GPU name for grouping
function normalizeGpuName(name: string): string {
  return name
    .replace(/\s*Direct3D.*$/i, '')
    .replace(/\s*OpenGL.*$/i, '')
    .replace(/\s*\(.*\).*$/i, '')
    .trim()
}
```

#### Aggregated Metrics
```typescript
interface LeaderboardEntry {
  // Identity
  gpuName: string              // Normalized GPU name
  vendor: string               // NVIDIA, AMD, Intel, Apple, ARM/Mobile

  // Aggregate Performance Metrics
  avgFps: number               // Average FPS across all samples
  medianFps: number            // Median FPS (more robust to outliers)
  maxFps: number               // Best FPS recorded
  minFps: number               // Worst FPS recorded
  p95Fps: number               // 95th percentile FPS

  avgStability: number         // Average stability score
  avgFrameTime: number         // Average frame time (ms)

  // Sample Statistics
  sampleCount: number          // Number of benchmark samples
  lastTested: Date             // Most recent test date

  // Breakdown by Configuration
  byApi: {
    webgl2: MetricSummary | null
    webgpu: MetricSummary | null
  }
  byBackend: Record<string, MetricSummary>
  byOs: Record<string, MetricSummary>

  // Ranking
  overallRank: number          // Global ranking
  vendorRank: number           // Ranking within vendor category
}

interface MetricSummary {
  avgFps: number
  sampleCount: number
}
```

## UI/UX Design

### Page Structure

```
┌─────────────────────────────────────────────────────────────┐
│                     GPU Performance Leaderboard              │
├─────────────────────────────────────────────────────────────┤
│  [Filter Panel]                                              │
│  ┌─────────┬─────────┬─────────┬─────────┬──────────────┐  │
│  │ Vendor  │   API   │ Backend │   OS    │    Search    │  │
│  │ [All ▾] │ [All ▾] │ [All ▾] │ [All ▾] │ [GPU name]   │  │
│  └─────────┴─────────┴─────────┴─────────┴──────────────┘  │
├─────────────────────────────────────────────────────────────┤
│  [Stats Cards]                                               │
│  ┌──────────────┬──────────────┬──────────────┐            │
│  │ Total GPUs   │ Total Tests  │ Last Update  │            │
│  │    342       │   15,847     │   2 hrs ago  │            │
│  └──────────────┴──────────────┴──────────────┘            │
├─────────────────────────────────────────────────────────────┤
│  [Leaderboard Table]                                         │
│  ┌─────┬────────────────────┬─────────┬──────────┬────────┐│
│  │Rank │ GPU Model          │ Avg FPS │ Stability│ Tests  ││
│  ├─────┼────────────────────┼─────────┼──────────┼────────┤│
│  │  1  │ NVIDIA RTX 4090    │  245.3  │  98.7%   │  842   ││
│  │  2  │ NVIDIA RTX 4080    │  198.5  │  97.2%   │  534   ││
│  │  3  │ AMD RX 7900 XTX    │  187.2  │  96.5%   │  312   ││
│  │  4  │ NVIDIA RTX 4070 Ti │  165.8  │  95.8%   │  425   ││
│  │  5  │ Apple M2 Max       │  142.3  │  99.1%   │  287   ││
│  │ ... │                    │         │          │        ││
│  └─────┴────────────────────┴─────────┴──────────┴────────┘│
│  [Row Click → Detail Modal]                                  │
└─────────────────────────────────────────────────────────────┘
```

### Filter System

#### Primary Filters
1. **Vendor Filter** (Multi-select)
   - NVIDIA
   - AMD
   - Intel
   - Apple
   - ARM/Mobile
   - Other

2. **API Filter** (Multi-select)
   - WebGL2
   - WebGPU

3. **Backend Filter** (Multi-select)
   - Metal
   - D3D12
   - Vulkan
   - OpenGL/ANGLE

4. **OS Filter** (Multi-select)
   - Windows
   - macOS
   - Linux
   - iOS
   - Android

5. **Search** (Text input)
   - Fuzzy search on GPU name

#### Secondary Filters (Advanced Panel)
- Minimum sample count (filter out unreliable data)
- Date range (e.g., last 30 days, last 90 days, all time)
- Performance range (FPS slider)
- Preset configuration

### Table Columns

#### Default View
| Column | Description | Sortable | Width |
|--------|-------------|----------|-------|
| Rank | Overall ranking | Yes | 60px |
| GPU Model | Normalized GPU name | Yes | Auto |
| Vendor | GPU vendor badge | Yes | 100px |
| Avg FPS | Average FPS with sparkline | Yes | 120px |
| Stability | Stability percentage | Yes | 100px |
| Tests | Sample count | Yes | 80px |
| Actions | Compare/Details buttons | No | 100px |

#### Expandable Row Details
When row is clicked/expanded:
- **API Breakdown**: WebGL2 vs WebGPU performance
- **Backend Breakdown**: Performance by graphics backend
- **OS Breakdown**: Performance by operating system
- **Recent Tests**: Timeline of recent benchmark submissions
- **Performance Distribution**: Histogram of FPS values

### Detail Modal

```
┌──────────────────────────────────────────────────────────┐
│  ◀ Back                    NVIDIA RTX 4090         [×]   │
├──────────────────────────────────────────────────────────┤
│  [Performance Overview]                                   │
│  ┌────────────┬────────────┬────────────┬────────────┐  │
│  │  Avg FPS   │  Max FPS   │  Min FPS   │  P95 FPS   │  │
│  │   245.3    │   312.8    │   198.5    │   268.4    │  │
│  └────────────┴────────────┴────────────┴────────────┘  │
│                                                           │
│  [Performance by Configuration] (Tabs)                    │
│  ┌──────┬──────┬─────────┬─────┐                        │
│  │ API  │ OS   │ Backend │ All │                        │
│  └──────┴──────┴─────────┴─────┘                        │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  WebGL2: 238.4 FPS (532 tests)                      │ │
│  │  WebGPU: 252.1 FPS (310 tests)                      │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                           │
│  [Performance Distribution Chart]                         │
│  ┌─────────────────────────────────────────────────────┐ │
│  │     ▁▂▃█████▆▃▂▁                                    │ │
│  │  150  200  250  300 FPS                             │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                           │
│  [Recent Tests Timeline]                                  │
│  2024-01-15: 245 FPS (Chrome, Windows 11, WebGPU)        │
│  2024-01-14: 252 FPS (Firefox, Windows 11, WebGL2)       │
│  ...                                                      │
│                                                           │
│  [Compare with Similar GPUs]                              │
│  + Add RTX 4080 to comparison                            │
│  + Add RTX 4070 Ti to comparison                         │
└──────────────────────────────────────────────────────────┘
```

### Comparison Feature

Multi-GPU side-by-side comparison:
```
┌──────────────────────────────────────────────────────────┐
│  GPU Comparison                                    [×]   │
├──────────────────────────────────────────────────────────┤
│  ┌──────────────┬──────────────┬──────────────┐         │
│  │ RTX 4090     │ RTX 4080     │ RX 7900 XTX  │         │
│  ├──────────────┼──────────────┼──────────────┤         │
│  │ Avg FPS      │              │              │         │
│  │ 245.3        │ 198.5        │ 187.2        │         │
│  ├──────────────┼──────────────┼──────────────┤         │
│  │ Stability    │              │              │         │
│  │ 98.7%        │ 97.2%        │ 96.5%        │         │
│  ├──────────────┼──────────────┼──────────────┤         │
│  │ WebGL2       │              │              │         │
│  │ 238.4 FPS    │ 192.1 FPS    │ 181.3 FPS    │         │
│  ├──────────────┼──────────────┼──────────────┤         │
│  │ WebGPU       │              │              │         │
│  │ 252.1 FPS    │ 204.8 FPS    │ 193.1 FPS    │         │
│  └──────────────┴──────────────┴──────────────┘         │
│                                                           │
│  [Performance Comparison Chart]                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  300 ┤ █                                            │ │
│  │      │ █                                            │ │
│  │  200 ┤ █  █                                         │ │
│  │      │ █  █  █                                      │ │
│  │  100 ┤ █  █  █                                      │ │
│  │      └────────────                                  │ │
│  │       4090 4080 7900                                │ │
│  └─────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

## API Design

### Endpoint: GET /api/leaderboard

#### Query Parameters
```typescript
interface LeaderboardQuery {
  // Filtering
  vendor?: string[]           // ['NVIDIA', 'AMD']
  api?: string[]              // ['webgl2', 'webgpu']
  backend?: string[]          // ['Metal', 'D3D12']
  os?: string[]               // ['Windows', 'macOS']
  search?: string             // Fuzzy search on GPU name

  // Pagination
  page?: number               // Default: 1
  limit?: number              // Default: 50, Max: 100

  // Sorting
  sortBy?: 'avgFps' | 'medianFps' | 'maxFps' | 'stability' | 'sampleCount' | 'lastTested'
  sortOrder?: 'asc' | 'desc'  // Default: 'desc'

  // Data filtering
  minSamples?: number         // Minimum sample count (default: 5)
  dateRange?: '7d' | '30d' | '90d' | 'all'  // Default: 'all'
}
```

#### Response Schema
```typescript
interface LeaderboardResponse {
  success: boolean
  data: {
    entries: LeaderboardEntry[]
    pagination: {
      total: number
      page: number
      limit: number
      pages: number
    }
    stats: {
      totalGpus: number
      totalTests: number
      lastUpdate: string
    }
    filters: {
      vendors: string[]         // Available vendors
      apis: string[]           // Available APIs
      backends: string[]       // Available backends
      osOptions: string[]      // Available OS options
    }
  }
  timestamp: string
}
```

### Endpoint: GET /api/leaderboard/:gpuId

Get detailed performance data for a specific GPU.

#### Response Schema
```typescript
interface GpuDetailResponse {
  success: boolean
  data: {
    gpu: LeaderboardEntry
    breakdown: {
      byApi: { api: string; metrics: MetricSummary }[]
      byBackend: { backend: string; metrics: MetricSummary }[]
      byOs: { os: string; metrics: MetricSummary }[]
      byBrowser: { browser: string; metrics: MetricSummary }[]
    }
    distribution: {
      bins: { min: number; max: number; count: number }[]
      percentiles: { p10: number; p25: number; p50: number; p75: number; p90: number; p95: number; p99: number }
    }
    recentTests: {
      id: string
      fps: number
      api: string
      os: string
      browser: string
      backend: string
      createdAt: string
    }[]
    similarGpus: LeaderboardEntry[]  // Top 5 similar performing GPUs
  }
  timestamp: string
}
```

## Implementation Plan

### Phase 1: API Implementation
1. Create aggregation queries with Prisma
2. Implement GPU name normalization utilities
3. Build leaderboard endpoint with filtering
4. Build GPU detail endpoint
5. Add caching layer (Redis or in-memory)

### Phase 2: UI Components
1. Install shadcn/ui components (table, tabs, badge, select, dialog)
2. Create LeaderboardTable component
3. Create FilterPanel component
4. Create GpuDetailModal component
5. Create ComparisonModal component

### Phase 3: Page Integration
1. Create /leaderboard page route
2. Implement client-side filtering and sorting
3. Add pagination controls
4. Integrate with i18n system
5. Add to navigation menu

### Phase 4: Enhancements
1. Add performance charts (Chart.js or Recharts)
2. Implement GPU comparison feature
3. Add export functionality (CSV/JSON)
4. Implement bookmark/favorite GPUs
5. Add social sharing

## Performance Considerations

### Database Optimization
```sql
-- Indexes for common queries
CREATE INDEX idx_samples_adapter_api ON samples(adapterName, api);
CREATE INDEX idx_samples_vendor ON samples(adapterName);
CREATE INDEX idx_samples_fps_desc ON samples(fps DESC);
CREATE INDEX idx_samples_created_at_desc ON samples(createdAt DESC);

-- Composite index for filtered queries
CREATE INDEX idx_samples_composite ON samples(adapterName, api, backend, os, createdAt);
```

### Caching Strategy
- Cache leaderboard data for 5 minutes
- Invalidate cache on new sample submission
- Use stale-while-revalidate pattern
- Implement per-filter cache keys

### Query Optimization
- Use Prisma aggregations for metrics
- Limit raw sample queries with SELECT specific columns
- Implement cursor-based pagination for large datasets
- Use database views for common aggregations

## Analytics

Track user interactions:
```typescript
// Events to track
trackLeaderboardView(filters)
trackLeaderboardFilter(filterType, value)
trackLeaderboardSort(column, order)
trackGpuDetailView(gpuName)
trackGpuComparison(gpuNames[])
trackLeaderboardExport(format)
```

## Security & Privacy

- No PII in leaderboard display
- Rate limit API endpoints (100 req/min)
- Sanitize search inputs to prevent injection
- Implement CORS for API endpoints
- Use read-only database user for queries

## Accessibility

- ARIA labels for table headers and controls
- Keyboard navigation support
- Screen reader announcements for filter changes
- High contrast mode support
- Focus management in modals

## Internationalization

Translation keys needed:
```json
{
  "leaderboard": {
    "title": "GPU Performance Leaderboard",
    "filters": {
      "vendor": "Vendor",
      "api": "API",
      "backend": "Backend",
      "os": "Operating System",
      "search": "Search GPU..."
    },
    "table": {
      "rank": "Rank",
      "gpu": "GPU Model",
      "vendor": "Vendor",
      "avgFps": "Avg FPS",
      "stability": "Stability",
      "tests": "Tests",
      "actions": "Actions"
    },
    "stats": {
      "totalGpus": "Total GPUs",
      "totalTests": "Total Tests",
      "lastUpdate": "Last Update"
    }
  }
}
```

## Testing Strategy

1. **Unit Tests**: API aggregation logic, normalization functions
2. **Integration Tests**: API endpoints with mock database
3. **E2E Tests**: Full user flow with Playwright
4. **Performance Tests**: Query performance with large datasets
5. **Accessibility Tests**: Automated a11y testing

## Future Enhancements

1. **Advanced Analytics**
   - Performance trends over time
   - GPU value score (performance per dollar)
   - Power efficiency rankings

2. **User Features**
   - User accounts for saved comparisons
   - Custom benchmark configurations
   - Community notes/reviews

3. **AI/ML Features**
   - GPU recommendation engine
   - Performance prediction for untested configs
   - Anomaly detection for suspicious results

4. **Data Visualization**
   - Interactive performance charts
   - 3D visualization of GPU landscape
   - Heat maps for performance across dimensions
