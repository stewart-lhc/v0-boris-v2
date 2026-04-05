# MVP2 Volume Rendering - System Architecture Diagram

## High-Level System Overview

```mermaid
graph TB
    subgraph Client["Client Browser"]
        UI["React UI<br/>(Scene Selector)"]
        WebGL["WebGL/WebGPU<br/>(Volume Renderer)"]
        Worker["Web Worker<br/>(SSIM Calculator)"]
        Cache["IndexedDB<br/>(Volume Cache)"]
    end

    subgraph API["Next.js API Routes"]
        ScenesAPI["/api/scenes<br/>(List Scenes)"]
        SceneAPI["/api/scenes/:id<br/>(Scene Details)"]
        RefsAPI["/api/scenes/:id/references<br/>(References)"]
        SamplesAPI["/api/samples<br/>(Submit Results)"]
    end

    subgraph Database["PostgreSQL"]
        ScenesDB[(scenes)]
        TFDB[(transfer_functions)]
        CameraDB[(camera_poses)]
        RefsDB[(references)]
        SamplesDB[(samples)]
    end

    subgraph CDN["CDN (Vercel/CloudFront)"]
        NPZ["volume.npz<br/>(3D Data)"]
        PNG["reference.png<br/>(Ground Truth)"]
        JSON["tf.json, camera.json<br/>(Metadata)"]
    end

    UI --> ScenesAPI
    UI --> SceneAPI
    UI --> RefsAPI
    UI --> CDN
    WebGL --> Worker
    Worker --> UI
    UI --> SamplesAPI

    ScenesAPI --> ScenesDB
    SceneAPI --> ScenesDB
    SceneAPI --> TFDB
    SceneAPI --> CameraDB
    SceneAPI --> RefsDB
    RefsAPI --> RefsDB
    SamplesAPI --> SamplesDB

    ScenesDB -.-> TFDB
    ScenesDB -.-> RefsDB
    TFDB -.-> RefsDB
    CameraDB -.-> RefsDB
    RefsDB -.-> SamplesDB

    style Client fill:#e1f5fe
    style API fill:#f3e5f5
    style Database fill:#e8f5e9
    style CDN fill:#fff3e0
```

## Database Entity Relationship Diagram

```mermaid
erDiagram
    scenes ||--o{ transfer_functions : "has many"
    scenes ||--o{ references : "has many"
    scenes ||--o{ samples : "used in"

    camera_poses ||--o{ references : "used in"
    camera_poses ||--o{ samples : "used in"

    transfer_functions ||--o{ references : "used in"
    transfer_functions ||--o{ samples : "used in"

    references ||--o{ samples : "compared with"

    scenes {
        varchar id PK
        varchar name
        varchar type "volume|sdf"
        jsonb voxel_dim
        jsonb voxel_spacing
        int bit_depth
        varchar npz_url
        timestamp created_at
    }

    transfer_functions {
        varchar id PK
        varchar scene_id FK
        varchar name
        jsonb stops
        timestamp created_at
    }

    camera_poses {
        varchar id PK
        varchar name
        jsonb eye
        jsonb target
        jsonb up
        real fov_deg
        timestamp created_at
    }

    references {
        serial id PK
        varchar scene_id FK
        varchar camera_id FK
        varchar tf_id FK
        varchar image_url
        varchar resolution
        timestamp created_at
    }

    samples {
        text id PK
        varchar scene_id FK
        varchar tf_id FK
        varchar camera_id FK
        int reference_id FK
        real ssim
        real step_size
        int max_steps
    }
```

## Data Flow Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant UI as React UI
    participant API as API Routes
    participant DB as PostgreSQL
    participant CDN as CDN/Storage
    participant Worker as Web Worker

    User->>UI: Open GPU Test
    UI->>API: GET /api/scenes
    API->>DB: Query scenes table
    DB-->>API: Return scenes
    API-->>UI: JSON response
    UI->>UI: Render scene selector

    User->>UI: Select "CT Head"
    UI->>API: GET /api/scenes/ct-head
    API->>DB: Query scene + TFs + cameras
    DB-->>API: Return full scene data
    API-->>UI: Scene details

    UI->>CDN: Fetch volume.npz
    CDN-->>UI: NPZ binary data
    UI->>UI: Parse NPZ + Create 3D texture

    User->>UI: Run Benchmark
    UI->>UI: Render 60 frames (WebGL/WebGPU)

    UI->>CDN: Fetch reference.png
    CDN-->>UI: Reference image

    UI->>Worker: Calculate SSIM
    Worker->>Worker: Downsample + Compare
    Worker-->>UI: SSIM result + heatmap

    UI->>API: POST /api/samples (with SSIM)
    API->>DB: Insert sample record
    DB-->>API: Success
    API-->>UI: Sample ID + stats

    UI->>User: Display results + SSIM
```

## CDN Directory Structure

```
/cdn/scenes/
├── ct-head/
│   ├── volume.npz                                    [~32MB, immutable]
│   ├── reference/
│   │   ├── cam-std-001_tf-default-v1.png            [1024x1024, sRGB]
│   │   └── cam-std-001_tf-bone-v1.png               [1024x1024, sRGB]
│   ├── tf/
│   │   ├── ct-default-v1.json                       [~1KB]
│   │   └── ct-bone-v1.json                          [~1KB]
│   └── camera/
│       └── cam-std-001.json                         [~500B]
│
├── bunny-volume/
│   ├── volume.npz                                    [~2MB, immutable]
│   ├── reference/
│   │   └── cam-std-001_tf-default-v1.png
│   ├── tf/
│   │   └── bunny-default-v1.json
│   └── camera/
│       └── cam-std-001.json
│
└── fractal-sdf/
    └── placeholder.npz
```

## API Request/Response Flow

```mermaid
graph LR
    subgraph Request
        R1["GET /api/scenes"]
        R2["GET /api/scenes/:id"]
        R3["GET /api/scenes/:id/references?camera_id=X&tf_id=Y"]
        R4["POST /api/samples"]
    end

    subgraph Validation
        V1["Cache Check<br/>(60s TTL)"]
        V2["Prisma Query"]
        V3["Zod Validation"]
    end

    subgraph Response
        S1["200: JSON Array<br/>(scenes list)"]
        S2["200: JSON Object<br/>(scene details)"]
        S3["200: JSON Array<br/>(filtered refs)"]
        S4["201: Sample ID<br/>+ stats"]
        E1["404: Not Found"]
        E2["400: Bad Request"]
        E3["500: Server Error"]
    end

    R1 --> V1 --> V2 --> S1
    R2 --> V1 --> V2 --> S2
    R2 -.-> E1
    R3 --> V1 --> V2 --> S3
    R4 --> V3 --> V2 --> S4
    R4 -.-> E2
    V2 -.-> E3
```

## SSIM Calculation Pipeline

```mermaid
graph TB
    Start([Rendered Canvas]) --> Extract[Extract ImageData]
    Reference([Reference Image]) --> ExtractRef[Extract ImageData]

    Extract --> Match{Dimensions<br/>Match?}
    ExtractRef --> Match

    Match -->|No| Resize[Resize to Match]
    Match -->|Yes| Transfer
    Resize --> Transfer

    Transfer[Transfer to Worker] --> Convert[RGBA → Grayscale]
    Convert --> Downsample{Size > 512px?}

    Downsample -->|Yes| DS[Downsample to 512px]
    Downsample -->|No| SSIM
    DS --> SSIM

    SSIM[Compute SSIM<br/>11x11 Gaussian] --> Heatmap[Generate Heatmap<br/>Jet/Inferno/Viridis]

    Heatmap --> Result([Return SSIM + Heatmap])

    style Start fill:#e3f2fd
    style Reference fill:#e3f2fd
    style Result fill:#c8e6c9
    style SSIM fill:#fff9c4
    style Heatmap fill:#ffe0b2
```

## Scaling Strategy

### Current (MVP2)
```
┌─────────────────────────────────────────┐
│  Vercel Edge Network (Global CDN)       │
│  - volume.npz (1 year cache)            │
│  - reference.png (1 year cache)         │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  Next.js Serverless Functions           │
│  - /api/scenes (60s cache)              │
│  - /api/scenes/:id (60s cache)          │
│  - /api/samples (no cache)              │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  PostgreSQL (Vercel Postgres/Neon)      │
│  - scenes, transfer_functions           │
│  - camera_poses, references, samples    │
└─────────────────────────────────────────┘
```

### Future (High Traffic)
```
┌─────────────────────────────────────────┐
│  CloudFlare CDN (Multi-region)          │
│  - Immutable assets (1 year cache)      │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  Load Balancer (AWS ALB)                │
└─────────────────────────────────────────┘
                    ↓
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ API Server 1 │  │ API Server 2 │  │ API Server N │
└──────────────┘  └──────────────┘  └──────────────┘
         ↓                ↓                  ↓
┌─────────────────────────────────────────────────┐
│  Redis Cluster (Distributed Cache)              │
│  - Scene metadata (5min TTL)                    │
│  - Rate limit counters                          │
└─────────────────────────────────────────────────┘
                    ↓
┌──────────────┐        ┌───────────────────────┐
│ PostgreSQL   │  ←───  │ Read Replicas (3x)    │
│ Primary      │        │ (Eventually Consistent)│
└──────────────┘        └───────────────────────┘
```

## Technology Stack

```mermaid
graph TB
    subgraph Frontend
        F1[Next.js 14 App Router]
        F2[TypeScript Strict Mode]
        F3[React Hooks]
        F4[Web Workers]
        F5[WebGL2/WebGPU]
    end

    subgraph Backend
        B1[Next.js API Routes]
        B2[Prisma ORM]
        B3[Zod Validation]
        B4[PostgreSQL 14+]
    end

    subgraph Infrastructure
        I1[Vercel Edge Functions]
        I2[Vercel Blob Storage]
        I3[Vercel Analytics]
        I4[GitHub Actions CI/CD]
    end

    subgraph Libraries
        L1[pako - NPZ parsing]
        L2[sharp - Image optimization]
        L3[lucide-react - Icons]
        L4[tailwindcss - Styling]
    end

    Frontend --> Backend
    Backend --> Infrastructure
    Frontend --> Libraries
    Infrastructure --> Backend

    style Frontend fill:#e1f5fe
    style Backend fill:#f3e5f5
    style Infrastructure fill:#fff3e0
    style Libraries fill:#e8f5e9
```

## Performance Optimization Layers

```mermaid
graph LR
    subgraph Client
        C1[Service Worker<br/>Asset Caching]
        C2[IndexedDB<br/>Volume Cache]
        C3[Web Worker<br/>SSIM Offload]
    end

    subgraph Network
        N1[HTTP/2 Push]
        N2[Brotli Compression]
        N3[DNS Prefetch]
    end

    subgraph API
        A1[Response Caching<br/>60s TTL]
        A2[Database Indexes]
        A3[Connection Pooling]
    end

    subgraph CDN
        D1[Edge Caching<br/>1 year immutable]
        D2[Image Optimization<br/>WebP/AVIF]
        D3[Geographic PoPs]
    end

    Client --> Network
    Network --> API
    API --> CDN

    style Client fill:#c8e6c9
    style Network fill:#b3e5fc
    style API fill:#f8bbd0
    style CDN fill:#ffe0b2
```

## Monitoring & Observability

```mermaid
graph TB
    subgraph Metrics
        M1[API Response Time<br/>p50, p95, p99]
        M2[Database Query Duration]
        M3[SSIM Calculation Time]
        M4[Volume Load Time]
    end

    subgraph Logs
        L1[API Request Logs]
        L2[Error Stack Traces]
        L3[User Actions]
        L4[Performance Marks]
    end

    subgraph Alerts
        A1[API Error Rate > 5%]
        A2[SSIM Failure Rate > 10%]
        A3[DB Query > 1s]
        A4[CDN Cache Hit < 90%]
    end

    subgraph Dashboards
        D1[Vercel Analytics]
        D2[Prisma Pulse]
        D3[Custom Dashboard<br/>Grafana/DataDog]
    end

    Metrics --> Dashboards
    Logs --> Dashboards
    Alerts --> D3

    style Metrics fill:#e3f2fd
    style Logs fill:#f3e5f5
    style Alerts fill:#ffebee
    style Dashboards fill:#e8f5e9
```

## Security Architecture

```mermaid
graph TB
    subgraph Input Validation
        I1[Zod Schema Validation]
        I2[SQL Injection Prevention<br/>Prisma Parameterization]
        I3[XSS Protection<br/>Response Sanitization]
    end

    subgraph Privacy
        P1[IP Address Hashing<br/>SHA-256 + Salt]
        P2[No PII Storage]
        P3[Anonymous Benchmarks]
    end

    subgraph Rate Limiting
        R1[10 req/min per IP]
        R2[100 samples/day per IP]
        R3[Redis-based Distributed<br/>Future]
    end

    subgraph CORS
        C1[Whitelist Domains]
        C2[Credentials: same-origin]
        C3[Preflight Caching]
    end

    Input Validation --> Privacy
    Privacy --> Rate Limiting
    Rate Limiting --> CORS

    style Input Validation fill:#e8f5e9
    style Privacy fill:#e3f2fd
    style Rate Limiting fill:#fff9c4
    style CORS fill:#f3e5f5
```

## Deployment Pipeline

```mermaid
graph LR
    Dev[Development] --> Commit[Git Commit]
    Commit --> CI[GitHub Actions CI]
    CI --> Tests{Tests Pass?}

    Tests -->|No| Failed[Build Failed]
    Tests -->|Yes| Preview[Vercel Preview]

    Preview --> Review{Code Review?}
    Review -->|Approved| Merge[Merge to Main]
    Review -->|Changes| Dev

    Merge --> Migration[Run DB Migration]
    Migration --> Deploy[Deploy to Production]
    Deploy --> Verify[Health Check]

    Verify --> Success[Production Live]
    Verify -.->|Failed| Rollback[Rollback]

    style Dev fill:#e3f2fd
    style Success fill:#c8e6c9
    style Failed fill:#ffcdd2
    style Rollback fill:#ffecb3
```

---

## Legend

### Color Coding
- 🔵 **Blue**: Client-side components
- 🟣 **Purple**: API/Backend layer
- 🟢 **Green**: Database layer
- 🟠 **Orange**: CDN/Static assets
- 🔴 **Red**: Error states
- 🟡 **Yellow**: Warning states

### Symbols
- `→`: Synchronous request/response
- `-.->`: Asynchronous or conditional flow
- `||--o{`: One-to-many relationship
- `PK`: Primary Key
- `FK`: Foreign Key

---

## Quick Reference Card

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Database** | PostgreSQL 14+ | Relational data storage |
| **ORM** | Prisma | Type-safe database access |
| **API** | Next.js 14 | Serverless API routes |
| **Cache** | Vercel Edge | 60s API, 1yr CDN |
| **SSIM** | Web Worker | Background computation |
| **CDN** | Vercel Blob | Static asset delivery |
| **Validation** | Zod | Runtime type checking |
| **Types** | TypeScript | Compile-time safety |

---

## Critical Paths

### 1. Scene Loading (Cold Start)
```
User → /api/scenes → Database → Cache → Response
Time: ~200ms (p95)
```

### 2. Volume Rendering
```
User → CDN (NPZ) → Parse → GPU Upload → Render
Time: ~650ms (256³, first load)
Time: ~150ms (cached)
```

### 3. SSIM Calculation
```
Canvas → Worker → Downsample → SSIM → Heatmap → UI
Time: ~420ms (1024² → 512² → SSIM)
```

### 4. Sample Submission
```
Client → /api/samples → Validation → Database → Stats → Response
Time: ~150ms (p95)
```

---

## API Response Formats

### Success Response
```json
{
  "success": true,
  "data": { /* entity data */ },
  "count": 3,
  "timestamp": "2025-01-15T10:00:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Scene 'invalid-id' not found",
  "error": "NOT_FOUND",
  "details": [/* validation errors */]
}
```

---

This diagram suite provides a complete visual overview of the MVP2 volume rendering architecture, from high-level system design down to performance optimization strategies.
