# MVP2 Volume Rendering - Database Schema & API Architecture

## Executive Summary

This document describes the database schema and RESTful API design for MVP2's volume rendering system. The architecture supports multiple 3D volume datasets, transfer functions, camera poses, and reference image comparisons with SSIM quality metrics.

---

## Database Schema Design

### Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    scenes ||--o{ transfer_functions : "has many"
    scenes ||--o{ references : "has many"
    scenes ||--o{ samples : "has many"
    camera_poses ||--o{ references : "used in"
    camera_poses ||--o{ samples : "used in"
    transfer_functions ||--o{ references : "used in"
    transfer_functions ||--o{ samples : "used in"
    references ||--o{ samples : "compared with"

    scenes {
        varchar id PK
        varchar name
        varchar type "volume|sdf"
        jsonb voxel_dim "[nx,ny,nz]"
        jsonb voxel_spacing "[sx,sy,sz]"
        int bit_depth "8|16"
        varchar license
        varchar license_url
        varchar npz_url
        timestamp created_at
        timestamp updated_at
    }

    transfer_functions {
        varchar id PK
        varchar scene_id FK
        varchar name
        jsonb stops "[{value,color,alpha}]"
        timestamp created_at
    }

    camera_poses {
        varchar id PK
        varchar name
        jsonb eye "[x,y,z]"
        jsonb target "[x,y,z]"
        jsonb up "[x,y,z]"
        real fov_deg
        timestamp created_at
    }

    references {
        serial id PK
        varchar scene_id FK
        varchar camera_id FK
        varchar tf_id FK
        varchar image_url
        varchar resolution "1024x1024"
        timestamp created_at
    }

    samples {
        text id PK
        varchar scene_id FK
        varchar tf_id FK
        varchar camera_id FK
        int reference_id FK
        real ssim "0-1"
        real step_size
        int max_steps
        boolean dynamic_res
        int seed
        int bit_depth
        int voxel_dim_x
        int voxel_dim_y
        int voxel_dim_z
        real voxel_spacing_x
        real voxel_spacing_y
        real voxel_spacing_z
        real data_scale
        real data_offset
    }
```

### Table Details

#### 1. **scenes** - Volume/SDF Dataset Registry
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR(64) | PK | Unique scene identifier (e.g., "ct-head") |
| name | VARCHAR(255) | NOT NULL | Display name ("CT Head") |
| type | VARCHAR(20) | CHECK IN ('volume','sdf') | Scene type |
| voxel_dim | JSONB | NULL for SDF | Volume dimensions [nx, ny, nz] |
| voxel_spacing | JSONB | NULL for SDF | Voxel spacing [sx, sy, sz] in mm |
| bit_depth | INTEGER | CHECK IN (8,16) | Data precision |
| license | VARCHAR(255) | NULL | License type |
| license_url | VARCHAR(512) | NULL | License URL |
| npz_url | VARCHAR(512) | NOT NULL | CDN path to volume data |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |
| updated_at | TIMESTAMP | AUTO | Last update timestamp |

**Indexes:** `type`

#### 2. **transfer_functions** - Color/Opacity Mappings
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR(64) | PK | Unique TF identifier |
| scene_id | VARCHAR(64) | FK → scenes.id | Associated scene |
| name | VARCHAR(255) | NOT NULL | Display name |
| stops | JSONB | NOT NULL | Array of {value, color, alpha} objects |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

**Indexes:** `scene_id`
**Constraints:** CASCADE delete when scene is deleted

#### 3. **camera_poses** - Predefined Viewpoints
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | VARCHAR(64) | PK | Unique camera identifier |
| name | VARCHAR(255) | NOT NULL | Display name |
| eye | JSONB | NOT NULL | Camera position [x, y, z] |
| target | JSONB | NOT NULL | Look-at point [x, y, z] |
| up | JSONB | NOT NULL | Up vector [x, y, z] |
| fov_deg | REAL | NOT NULL | Field of view (degrees) |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

**No indexes needed** (small lookup table)

#### 4. **references** - Ground Truth Images
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | SERIAL | PK | Auto-increment ID |
| scene_id | VARCHAR(64) | FK → scenes.id | Associated scene |
| camera_id | VARCHAR(64) | FK → camera_poses.id | Camera used |
| tf_id | VARCHAR(64) | FK → transfer_functions.id | Transfer function used |
| image_url | VARCHAR(512) | NOT NULL | CDN path to PNG |
| resolution | VARCHAR(32) | NOT NULL | Image resolution (e.g., "1024x1024") |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation timestamp |

**Indexes:** `scene_id`, `camera_id`, `tf_id`
**Constraints:**
- CASCADE delete when parent deleted
- UNIQUE (scene_id, camera_id, tf_id, resolution)

#### 5. **samples** - Benchmark Results (Extended)
**New columns added to existing MVP1 `samples` table:**

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| scene_id | VARCHAR(64) | FK → scenes.id | Scene being rendered |
| tf_id | VARCHAR(64) | FK → transfer_functions.id | Transfer function used |
| camera_id | VARCHAR(64) | FK → camera_poses.id | Camera pose used |
| reference_id | INTEGER | FK → references.id | Reference image for comparison |
| ssim | REAL | CHECK 0-1 | Structural similarity score |
| step_size | REAL | NULL | Ray marching step size |
| max_steps | INTEGER | NULL | Max ray marching iterations |
| dynamic_res | BOOLEAN | NULL | Dynamic resolution enabled |
| seed | INTEGER | NULL | Random seed for reproducibility |
| bit_depth | INTEGER | NULL | Data bit depth |
| voxel_dim_x/y/z | INTEGER | NULL | Volume dimensions |
| voxel_spacing_x/y/z | REAL | NULL | Voxel spacing (mm) |
| data_scale | REAL | NULL | Normalization scale |
| data_offset | REAL | NULL | Normalization offset |

**Indexes:** `scene_id`, `tf_id`, `camera_id`, `ssim`
**Constraints:** SET NULL on parent delete (preserve historical data)

---

## RESTful API Design

### Base URL
```
https://yourdomain.com/api
```

### Endpoints

#### 1. **GET /api/scenes**
List all available scenes with basic metadata.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "ct-head",
      "name": "CT Head",
      "type": "volume",
      "voxelDim": [256, 256, 256],
      "voxelSpacing": [1.0, 1.0, 1.5],
      "bitDepth": 16,
      "license": "Public Domain",
      "licenseUrl": "https://graphics.stanford.edu/data/voldata/",
      "npzUrl": "/cdn/scenes/ct-head/volume.npz",
      "defaultTransferFunction": {
        "id": "ct-default-v1",
        "name": "CT Default",
        "stops": [...]
      },
      "hasReferences": true,
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ],
  "count": 3
}
```

**Cache-Control:** `public, max-age=60`

---

#### 2. **GET /api/scenes/:id**
Get detailed information about a specific scene.

**URL Parameters:**
- `id` (string): Scene identifier (e.g., "ct-head")

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "ct-head",
    "name": "CT Head",
    "type": "volume",
    "voxelDim": [256, 256, 256],
    "voxelSpacing": [1.0, 1.0, 1.5],
    "bitDepth": 16,
    "license": "Public Domain",
    "licenseUrl": "https://graphics.stanford.edu/data/voldata/",
    "npzUrl": "/cdn/scenes/ct-head/volume.npz",
    "transferFunctions": [
      {
        "id": "ct-default-v1",
        "name": "CT Default",
        "stops": [
          {"value": 0.00, "color": "#000000", "alpha": 0.00},
          {"value": 0.30, "color": "#7f7f7f", "alpha": 0.20},
          {"value": 0.60, "color": "#ffffff", "alpha": 0.90}
        ]
      }
    ],
    "cameras": [
      {
        "id": "cam-std-001",
        "name": "Standard View",
        "eye": [0.7, 0.6, 1.2],
        "target": [0.0, 0.0, 0.0],
        "up": [0.0, 1.0, 0.0],
        "fovDeg": 35.0
      }
    ],
    "references": [
      {
        "id": 1,
        "sceneId": "ct-head",
        "imageUrl": "/cdn/scenes/ct-head/reference/cam-std-001_tf-default-v1.png",
        "resolution": "1024x1024",
        "camera": {...},
        "transferFunction": {...}
      }
    ],
    "createdAt": "2025-01-15T10:00:00Z",
    "updatedAt": "2025-01-15T10:00:00Z"
  }
}
```

**Cache-Control:** `public, max-age=60`

**Error Responses:**
- `404`: Scene not found

---

#### 3. **GET /api/scenes/:id/references**
Get all reference images for a scene with optional filtering.

**URL Parameters:**
- `id` (string): Scene identifier

**Query Parameters:**
- `camera_id` (string, optional): Filter by camera pose
- `tf_id` (string, optional): Filter by transfer function
- `resolution` (string, optional): Filter by resolution (e.g., "1024x1024")

**Example:**
```
GET /api/scenes/ct-head/references?camera_id=cam-std-001&tf_id=ct-default-v1
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "sceneId": "ct-head",
      "sceneName": "CT Head",
      "imageUrl": "/cdn/scenes/ct-head/reference/cam-std-001_tf-default-v1.png",
      "resolution": "1024x1024",
      "camera": {
        "id": "cam-std-001",
        "name": "Standard View",
        "eye": [0.7, 0.6, 1.2],
        "target": [0.0, 0.0, 0.0],
        "up": [0.0, 1.0, 0.0],
        "fovDeg": 35.0
      },
      "transferFunction": {
        "id": "ct-default-v1",
        "name": "CT Default",
        "stops": [...]
      },
      "createdAt": "2025-01-15T10:00:00Z"
    }
  ],
  "count": 1,
  "filters": {
    "sceneId": "ct-head",
    "cameraId": "cam-std-001",
    "tfId": "ct-default-v1",
    "resolution": null
  }
}
```

**Cache-Control:** `public, max-age=60`

---

#### 4. **POST /api/samples** (Extended from MVP1)
Submit benchmark sample with volume rendering data.

**Extended Request Body:**
```json
{
  "env": { /* existing MVP1 fields */ },
  "metrics": { /* existing MVP1 fields */ },
  "config": { /* existing MVP1 fields */ },
  "system": { /* existing MVP1 fields */ },

  // NEW: Volume rendering context
  "volume": {
    "sceneId": "ct-head",
    "tfId": "ct-default-v1",
    "cameraId": "cam-std-001",
    "referenceId": 1,
    "ssim": 0.9234,
    "stepSize": 0.005,
    "maxSteps": 1024,
    "dynamicRes": true,
    "seed": 42,
    "bitDepth": 16,
    "voxelDim": [256, 256, 256],
    "voxelSpacing": [1.0, 1.0, 1.5],
    "scale": 1.0,
    "offset": 0.0
  }
}
```

**Response:** Same as MVP1 with additional stats

---

## Data Flow Architecture

### 1. Scene Loading Flow
```
Client Request → GET /api/scenes → Database Query → Cache (60s) → JSON Response
```

### 2. Volume Rendering Flow
```
1. Load Scene Metadata → GET /api/scenes/:id
2. Download NPZ Volume → CDN (immutable cache)
3. Load Transfer Function → From scene metadata
4. Load Camera Pose → From scene metadata
5. Render with WebGL/WebGPU
6. Compare to Reference → Fetch from CDN
7. Calculate SSIM → Web Worker
8. Submit Results → POST /api/samples
```

### 3. Reference Image Flow
```
1. GET /api/scenes/:id/references?camera_id=X&tf_id=Y
2. Fetch reference PNG from CDN
3. Calculate SSIM in Web Worker
4. Display difference heatmap
```

---

## CDN Structure & Caching Strategy

### CDN Path Convention
```
/cdn/scenes/{scene-id}/
  ├── volume.npz                          (immutable, 1 year cache)
  ├── reference/
  │   ├── cam-std-001_tf-default-v1.png  (immutable, 1 year cache)
  │   └── cam-std-001_tf-bone-v1.png
  ├── tf/
  │   ├── ct-default-v1.json             (immutable, 1 year cache)
  │   └── ct-bone-v1.json
  └── camera/
      └── cam-std-001.json               (immutable, 1 year cache)
```

### Cache Headers
```http
# Static Assets (NPZ, PNG, JSON)
Cache-Control: public, max-age=31536000, immutable

# API Endpoints
Cache-Control: public, max-age=60, s-maxage=60
```

---

## Technology Recommendations

### Database
- **PostgreSQL 14+** - Required for JSONB support and advanced indexing
- **Connection Pooling**: PgBouncer or Prisma connection pooling
- **Backup Strategy**: Daily automated backups with 30-day retention

### API Layer
- **Next.js 14 App Router** - Server-side API routes with edge caching
- **Prisma ORM** - Type-safe database access with migrations
- **Zod** - Runtime validation for API requests

### CDN & Storage
- **Vercel Blob Storage** or **AWS S3 + CloudFront** - For NPZ and PNG assets
- **Immutable URLs** - Content-addressed URLs for perfect caching
- **Compression**: Gzip/Brotli for JSON, PNG optimization for images

### Caching Strategy
1. **API Layer**: 60-second cache for metadata endpoints
2. **CDN Layer**: 1-year immutable cache for static assets
3. **Client Layer**: IndexedDB for volume data caching (optional)

---

## Scalability Considerations

### Performance Bottlenecks & Solutions

#### 1. **Large Volume Downloads**
**Problem**: NPZ files can be 50-500MB
**Solutions**:
- ✅ Strong CDN caching (1 year immutable)
- ✅ Provide 8-bit and 16-bit variants
- 🔄 Future: Implement Zarr for chunked loading
- 🔄 Future: Progressive loading with LOD

#### 2. **Database Query Performance**
**Problem**: Complex joins for scene details
**Solutions**:
- ✅ Proper indexing on foreign keys
- ✅ Short API cache (60s) for read-heavy endpoints
- 🔄 Future: Redis for hot scene metadata
- 🔄 Future: GraphQL for flexible queries

#### 3. **SSIM Calculation Load**
**Problem**: Client-side CPU-intensive computation
**Solutions**:
- ✅ Web Workers for non-blocking computation
- ✅ Downsample to 512px before comparison
- 🔄 Future: Server-side SSIM via Cloudflare Workers
- 🔄 Future: GPU-accelerated SSIM with WebGL

#### 4. **High Traffic to Reference Images**
**Problem**: Concurrent users downloading same PNGs
**Solutions**:
- ✅ Aggressive CDN caching (1 year)
- ✅ Multiple CDN PoPs (Vercel/CloudFront)
- ✅ Optimized PNG compression (OptiPNG, pngquant)

---

## Horizontal Scaling Strategy

### Current Architecture (MVP2)
```
┌─────────────┐
│   Vercel    │ ← Serverless API routes (auto-scaling)
└─────────────┘
       ↓
┌─────────────┐
│  PostgreSQL │ ← Single instance (Vercel Postgres/Neon)
└─────────────┘
       ↓
┌─────────────┐
│  CDN (Edge) │ ← Global distribution (Vercel/CloudFront)
└─────────────┘
```

### Future Scaling (High Traffic)
```
┌─────────────┐
│ Load Balancer│
└─────────────┘
       ↓
┌─────────────┐     ┌─────────────┐
│  API Server │ ... │  API Server │ (N replicas)
└─────────────┘     └─────────────┘
       ↓                    ↓
┌─────────────┐     ┌─────────────┐
│   Redis     │     │   PgPool    │ (Read replicas)
│  (Cache)    │     │ (Write/Read)│
└─────────────┘     └─────────────┘
       ↓                    ↓
┌─────────────┐     ┌─────────────┐
│ PostgreSQL  │ ... │  PostgreSQL │
│   Primary   │     │   Replica   │
└─────────────┘     └─────────────┘
       ↓
┌─────────────┐
│  CDN (Edge) │ ← Global caching layer
└─────────────┘
```

**Scaling Triggers:**
- **Database**: > 1000 QPS → Add read replicas
- **API**: > 100 req/s → Add Redis caching layer
- **Storage**: > 10TB → Migrate to object storage with Zarr chunking

---

## Security & Privacy

### Data Protection
- ✅ IP address hashing (SHA-256 with salt) for rate limiting
- ✅ No PII stored in samples table
- ✅ Anonymous benchmark submissions
- ✅ CORS restricted to your domain

### Rate Limiting
- ✅ 10 samples per minute per IP hash (in-memory)
- 🔄 Future: Redis-based distributed rate limiting
- 🔄 Future: Cloudflare rate limiting rules

### API Security
- ✅ Input validation with Zod schemas
- ✅ SQL injection prevention (Prisma parameterization)
- ✅ XSS protection (JSON response sanitization)
- 🔄 Future: API key authentication for write operations

---

## Migration Path

### Step 1: Database Setup
```bash
# Run migration
psql $DATABASE_URL < prisma/migrations/002_mvp2_volume_rendering.sql

# Generate Prisma client
npx prisma generate

# Verify schema
npx prisma db pull
```

### Step 2: Seed Initial Data
Migration already includes seed data for:
- 3 scenes (ct-head, bunny-volume, fractal-sdf)
- 2 camera poses
- 3 transfer functions
- 3 reference images

### Step 3: Deploy CDN Assets
```bash
# Upload volume data
aws s3 cp ct-head.npz s3://your-bucket/cdn/scenes/ct-head/volume.npz

# Upload reference images
aws s3 cp reference.png s3://your-bucket/cdn/scenes/ct-head/reference/cam-std-001_tf-default-v1.png

# Set cache headers
aws s3api put-object --cache-control "public, max-age=31536000, immutable" ...
```

### Step 4: Update Frontend
1. Import types from `lib/types/volume-rendering.ts`
2. Fetch scenes from `/api/scenes`
3. Load volume data from CDN
4. Calculate SSIM against references

---

## Monitoring & Observability

### Key Metrics to Track
1. **API Performance**
   - `/api/scenes` response time (p50, p95, p99)
   - `/api/samples` POST success rate
   - Database query duration

2. **CDN Performance**
   - NPZ download time by region
   - Cache hit ratio (target: >95%)
   - Bandwidth usage per scene

3. **User Experience**
   - SSIM calculation time (target: <500ms)
   - Volume load time (target: <5s for 256³ @ 16-bit)
   - Frame rate during rendering

### Logging Strategy
```typescript
// API request logging
console.log({
  endpoint: '/api/scenes',
  method: 'GET',
  duration: 45,
  cacheHit: true,
  userId: 'anonymous'
})

// Sample submission logging
console.log({
  sampleId: 'cm1x2y3z',
  sceneId: 'ct-head',
  ssim: 0.9234,
  fps: 58.4,
  api: 'webgpu'
})
```

---

## API Versioning Strategy

### Current: Implicit v1
```
/api/scenes
/api/samples
```

### Future: Explicit Versioning
```
/api/v2/scenes          # New features
/api/v2/samples         # Breaking changes
/api/v1/scenes          # Legacy support (deprecated)
```

**Deprecation Policy:**
- 6-month notice for breaking changes
- 12-month legacy support period
- Clear migration guide in docs

---

## Testing Strategy

### Unit Tests
- Prisma schema validation
- API route handlers
- SSIM calculation algorithms

### Integration Tests
- End-to-end API flows
- Database transactions
- CDN asset availability

### Load Tests
- 1000 concurrent scene requests
- 100 samples/second submission
- Large volume (512³) download performance

---

## Conclusion

This architecture provides:
- ✅ **Scalable**: Horizontal scaling via read replicas and CDN
- ✅ **Performant**: 60s API cache, 1-year CDN cache, indexed queries
- ✅ **Maintainable**: Type-safe schema, RESTful design, clear separation
- ✅ **Extensible**: Easy to add new scenes, cameras, transfer functions

### Next Steps
1. Deploy migration to staging database
2. Upload seed volume data to CDN
3. Implement frontend scene selector
4. Add SSIM calculation worker
5. Monitor performance metrics

**Estimated Implementation Time:** 2-3 sprints (4-6 weeks)
