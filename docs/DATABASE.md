# Database Setup Guide

This project uses PostgreSQL with Prisma ORM for storing benchmark samples.

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
pnpm add -D prisma @prisma/client
```

### 2. Setup Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and update `DATABASE_URL` with your PostgreSQL credentials:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/volume_shader_db"
```

### 3. Create Database

```sql
CREATE DATABASE volume_shader_db;
```

### 4. Run Migrations

Generate Prisma Client and apply schema:

```bash
# Generate Prisma Client
pnpm prisma generate

# Apply migrations
pnpm prisma db push

# Or use manual SQL migration
psql -U user -d volume_shader_db -f prisma/migrations/001_mvp1_schema.sql
```

### 5. Verify Setup

```bash
# Open Prisma Studio to browse data
pnpm prisma studio
```

## Schema Overview

### Tables

#### `samples` - Benchmark Data
Stores comprehensive benchmark results with full environment information:

**Graphics Environment (PRD-aligned)**:
- `api` - Graphics API ('webgl2' | 'webgpu')
- `adapter_name` - GPU name (e.g., "Apple M2 Max")
- `backend` - Graphics backend (Metal/D3D12/Vulkan/ANGLE-*)
- `browser_name`, `browser_version` - Browser info
- `os` - Operating system

**WebGPU Fields**:
- `wgpu_features` - JSONB array of features
- `wgpu_limits` - JSONB object of limits

**WebGL Fields**:
- `gl_extensions` - JSONB array of extensions

**Metrics & Config**: fps, frameTime, kernelIterations, etc.

#### `analytics_events` - Analytics Data
Tracks user interactions and events.

### Indexes

Performance indexes on frequently queried fields:
- `api`, `adapter_name`, `backend`, `browser_name`, `gpu`, `created_at`

## Development Commands

```bash
# Generate Prisma Client after schema changes
pnpm prisma generate

# Push schema changes to database
pnpm prisma db push

# Open Prisma Studio
pnpm prisma studio

# Reset database (WARNING: deletes all data)
pnpm prisma migrate reset

# Create a new migration
pnpm prisma migrate dev --name migration_name
```

## Production Deployment

### Vercel / Serverless Platforms

1. Set `DATABASE_URL` environment variable in platform settings
2. Run migrations as part of build process:

```json
{
  "scripts": {
    "postinstall": "prisma generate",
    "build": "prisma db push && next build"
  }
}
```

### Traditional Hosting

1. Run migrations manually on production database
2. Ensure `DATABASE_URL` points to production PostgreSQL
3. Consider connection pooling (e.g., PgBouncer) for high traffic

## Troubleshooting

### Connection Errors

- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env`
- Ensure database exists: `psql -l`

### Migration Issues

```bash
# Reset schema (development only)
pnpm prisma migrate reset

# Force push schema
pnpm prisma db push --force-reset
```

### Prisma Client Not Found

```bash
pnpm prisma generate
```

## Data Privacy

All personally identifiable information is protected:
- IP addresses are hashed with salt (never stored as plain text)
- User agents are truncated to 200 characters
- No tracking cookies or persistent user identifiers
- All environment fields are optional (handle privacy restrictions)

## Monitoring

Query slow queries:

```sql
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

Check table sizes:

```sql
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```
