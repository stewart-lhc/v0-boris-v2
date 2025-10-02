-- MVP1 PRD Database Migration
-- Implements schema from PRD lines 260-272

-- Create samples table with full PRD-compliant fields
CREATE TABLE IF NOT EXISTS samples (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

    -- Graphics API & Environment (PRD-aligned)
    api TEXT,
    adapter_name TEXT,
    backend TEXT,
    browser_name TEXT,
    browser_version TEXT,
    os TEXT,

    -- WebGPU-specific fields
    wgpu_features JSONB,
    wgpu_limits JSONB,

    -- WebGL-specific fields
    gl_extensions JSONB,

    -- Benchmark Metrics
    fps DOUBLE PRECISION NOT NULL,
    frame_time DOUBLE PRECISION NOT NULL,
    fps_min DOUBLE PRECISION NOT NULL,
    fps_max DOUBLE PRECISION NOT NULL,
    duration DOUBLE PRECISION NOT NULL,
    stability DOUBLE PRECISION NOT NULL,

    -- Render Configuration
    kernel_iterations INTEGER NOT NULL,
    step_size DOUBLE PRECISION NOT NULL,
    resolution_scale DOUBLE PRECISION NOT NULL,
    zoom DOUBLE PRECISION NOT NULL,
    preset_name TEXT,

    -- Legacy System Info
    gpu TEXT NOT NULL,
    user_agent TEXT NOT NULL,
    screen_width INTEGER NOT NULL,
    screen_height INTEGER NOT NULL,
    pixel_ratio DOUBLE PRECISION NOT NULL,
    webgl_version TEXT,
    webgl_vendor TEXT,
    webgl_renderer TEXT,
    max_texture_size INTEGER,

    -- Privacy & Analytics
    ip_hash TEXT,
    notes TEXT,
    session_id TEXT
);

-- Create indexes for query performance
CREATE INDEX IF NOT EXISTS idx_samples_api ON samples(api);
CREATE INDEX IF NOT EXISTS idx_samples_adapter_name ON samples(adapter_name);
CREATE INDEX IF NOT EXISTS idx_samples_backend ON samples(backend);
CREATE INDEX IF NOT EXISTS idx_samples_browser_name ON samples(browser_name);
CREATE INDEX IF NOT EXISTS idx_samples_gpu ON samples(gpu);
CREATE INDEX IF NOT EXISTS idx_samples_created_at ON samples(created_at);
CREATE INDEX IF NOT EXISTS idx_samples_ip_hash ON samples(ip_hash);

-- Create analytics_events table
CREATE TABLE IF NOT EXISTS analytics_events (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    event_type TEXT NOT NULL,
    event_data JSONB,
    session_id TEXT,
    user_agent TEXT,
    ip_hash TEXT
);

CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at);

-- Add update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_samples_updated_at BEFORE UPDATE ON samples
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
