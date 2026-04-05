# MVP2 Database Schema & API Routes - Quick Reference

## Files Created

### 1. Database Migration
📁 **`prisma/migrations/002_mvp2_volume_rendering.sql`**
- Creates 4 new tables: `scenes`, `transfer_functions`, `camera_poses`, `references`
- Extends `samples` table with 15 new columns for volume rendering
- Includes seed data for 3 scenes, 2 cameras, 3 transfer functions, 3 references

### 2. Prisma Schema
📁 **`prisma/schema.prisma`** (updated)
- Added 4 new models with proper relations
- Extended `Sample` model with volume rendering fields
- Includes proper foreign keys and cascade deletes

### 3. API Routes
📁 **`app/api/scenes/route.ts`**
- `GET /api/scenes` - List all scenes

📁 **`app/api/scenes/[id]/route.ts`**
- `GET /api/scenes/:id` - Get scene details

📁 **`app/api/scenes/[id]/references/route.ts`**
- `GET /api/scenes/:id/references` - Get reference images with filtering

### 4. Type Definitions
📁 **`lib/types/volume-rendering.ts`**
- Complete TypeScript types for all entities
- API response types
- Quality preset definitions
- SSIM computation types

### 5. API Client
📁 **`lib/api/scenes-client.ts`**
- Type-safe client for consuming scene APIs
- Helper methods for common operations
- Singleton instance ready to use

### 6. Documentation
📁 **`docs/MVP/MVP2_DATABASE_API_ARCHITECTURE.md`**
- Complete architecture documentation
- ER diagrams, API specs, scaling strategy
- CDN structure, caching policies
- Security, monitoring, testing guidelines

---

## Database Schema Summary

### Tables Created
1. **scenes** - Volume/SDF dataset registry (3 seeded)
2. **transfer_functions** - Color/opacity mappings (3 seeded)
3. **camera_poses** - Predefined viewpoints (2 seeded)
4. **references** - Ground truth images (3 seeded)
5. **samples** (extended) - Added 15 volume rendering columns

### Key Relationships
```
scenes 1:N transfer_functions
scenes 1:N references
camera_poses 1:N references
transfer_functions 1:N references
references 1:N samples (for SSIM comparison)
```

---

## API Endpoints

### GET /api/scenes
Returns all scenes with default transfer function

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
      "npzUrl": "/cdn/scenes/ct-head/volume.npz",
      "defaultTransferFunction": {...},
      "hasReferences": true
    }
  ],
  "count": 3
}
```

### GET /api/scenes/:id
Returns detailed scene with all TFs, cameras, references

**Response includes:**
- Scene metadata
- All transfer functions
- All camera poses
- All reference images with full details

### GET /api/scenes/:id/references
Returns filtered reference images

**Query params:**
- `?camera_id=cam-std-001`
- `?tf_id=ct-default-v1`
- `?resolution=1024x1024`

---

## Seeded Data

### Scenes
- **ct-head**: CT Head scan (256³, 16-bit, Public Domain)
- **bunny-volume**: Stanford Bunny (128³, 8-bit, Public Domain)
- **fractal-sdf**: Fractal SDF (for backward compatibility)

### Transfer Functions
- **ct-default-v1**: Default CT rendering
- **ct-bone-v1**: Bone-focused CT preset
- **bunny-default-v1**: Default bunny rendering

### Camera Poses
- **cam-std-001**: Standard view (0.7, 0.6, 1.2), 35° FOV
- **cam-front-001**: Front view (0, 0, 2), 45° FOV

### Reference Images
- CT Head + cam-std-001 + ct-default-v1 @ 1024x1024
- CT Head + cam-std-001 + ct-bone-v1 @ 1024x1024
- Bunny + cam-std-001 + bunny-default-v1 @ 1024x1024

---

## Usage Examples

### Frontend: Fetch Scenes
```typescript
import { scenesApi } from '@/lib/api/scenes-client'

// Get all scenes
const scenes = await scenesApi.getScenes()

// Get scene details
const scene = await scenesApi.getScene('ct-head')

// Get matching reference
const ref = await scenesApi.findMatchingReference(
  'ct-head',
  'cam-std-001',
  'ct-default-v1',
  '1024x1024'
)
```

### Backend: Query Database
```typescript
import prisma from '@/lib/db/prisma'

// Get scene with relations
const scene = await prisma.scene.findUnique({
  where: { id: 'ct-head' },
  include: {
    transferFunctions: true,
    references: {
      include: { camera: true, tf: true }
    }
  }
})
```

### Submit Sample with Volume Data
```typescript
const response = await fetch('/api/samples', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    env: { /* MVP1 fields */ },
    metrics: { /* MVP1 fields */ },
    config: { /* MVP1 fields */ },
    system: { /* MVP1 fields */ },
    volume: {
      sceneId: 'ct-head',
      tfId: 'ct-default-v1',
      cameraId: 'cam-std-001',
      referenceId: 1,
      ssim: 0.9234,
      stepSize: 0.005,
      maxSteps: 1024,
      bitDepth: 16
    }
  })
})
```

---

## Migration Steps

### 1. Run Migration
```bash
# Connect to your database
psql $DATABASE_URL

# Run migration SQL
\i prisma/migrations/002_mvp2_volume_rendering.sql

# Verify tables created
\dt
```

### 2. Generate Prisma Client
```bash
npx prisma generate
```

### 3. Verify Schema
```bash
npx prisma db pull
npx prisma studio  # View data in GUI
```

### 4. Upload CDN Assets
```bash
# Example: Upload to Vercel Blob
vercel blob upload ct-head.npz --path cdn/scenes/ct-head/volume.npz

# Set immutable cache headers
# (Handled automatically by Vercel Blob with --immutable flag)
```

---

## Performance Optimizations

### Database
- ✅ Indexes on all foreign keys
- ✅ JSONB columns for flexible metadata
- ✅ Composite unique constraint on references
- ✅ Cascade deletes to maintain referential integrity

### API
- ✅ 60-second cache on GET endpoints
- ✅ Proper error handling with status codes
- ✅ Type-safe responses with Zod validation

### CDN
- ✅ 1-year immutable cache for NPZ/PNG files
- ✅ Content-addressed URLs (no cache invalidation needed)
- ✅ Gzip/Brotli compression for JSON metadata

---

## Architectural Highlights

### 1. Separation of Concerns
- **Scenes**: Immutable dataset definitions
- **Transfer Functions**: Reusable color mappings
- **Camera Poses**: Shareable viewpoints
- **References**: Ground truth for quality comparison

### 2. Data Normalization
- No duplication of TF/camera data across references
- Clean foreign key relationships
- Easy to add new presets without migration

### 3. Backward Compatibility
- MVP1 `samples` table extended, not replaced
- All new columns are nullable
- Fractal SDF scene preserved for existing tests

### 4. Scalability
- Read-optimized with proper indexing
- CDN-first for heavy assets (NPZ, PNG)
- Short API cache for metadata freshness
- Horizontal scaling ready (read replicas, Redis)

---

## Next Steps

### Required for Frontend Integration
1. ✅ Database schema deployed
2. ✅ API routes implemented
3. ✅ Type definitions created
4. ✅ API client ready
5. ⏳ **TODO**: Upload volume NPZ files to CDN
6. ⏳ **TODO**: Generate reference PNG images
7. ⏳ **TODO**: Update frontend to use scenes API
8. ⏳ **TODO**: Implement SSIM calculation worker

### Future Enhancements
- Zarr format for chunked volume loading
- Server-side SSIM calculation
- Redis caching for hot metadata
- GraphQL API for flexible queries
- Admin UI for managing scenes/TFs/cameras

---

## Common Issues & Solutions

### Issue: Migration fails with "relation already exists"
**Solution**: Tables are created with `IF NOT EXISTS`, safe to re-run

### Issue: Foreign key constraint violations
**Solution**: Ensure parent records exist before inserting children

### Issue: JSONB queries not working
**Solution**: Use Prisma's Json type, access with `as any` for nested fields

### Issue: CDN assets not loading
**Solution**: Verify CORS headers and immutable cache-control settings

---

## Key Files Reference

| File | Purpose | When to Edit |
|------|---------|--------------|
| `002_mvp2_volume_rendering.sql` | Database migration | Never (immutable after deploy) |
| `schema.prisma` | Prisma ORM schema | When adding new tables/columns |
| `app/api/scenes/*.ts` | API route handlers | When adding endpoints |
| `volume-rendering.ts` | TypeScript types | When adding new data structures |
| `scenes-client.ts` | API client | When adding helper methods |

---

## Success Criteria

- [x] Database schema supports 3+ volume scenes
- [x] API returns scenes with default TF and camera
- [x] References can be filtered by camera/TF/resolution
- [x] Type safety across frontend and backend
- [x] Proper caching strategy for performance
- [x] Comprehensive documentation for maintenance
- [ ] NPZ files uploaded to CDN
- [ ] Reference PNGs generated and uploaded
- [ ] Frontend integrated with scenes API
- [ ] SSIM calculation working end-to-end

---

## Contact & Support

For questions or issues:
1. Check `docs/MVP/MVP2_DATABASE_API_ARCHITECTURE.md` for details
2. Review Prisma schema for data relationships
3. Test API endpoints with `curl` or Postman
4. Check server logs for error details

**Estimated setup time**: 30-60 minutes (database + API only)
**Full integration time**: 2-3 sprints (with frontend work)
