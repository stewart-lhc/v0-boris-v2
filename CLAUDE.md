# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 14 application featuring a WebGL-based Volume Shader GPU performance test. The project is auto-synced with v0.app and deployed on Vercel.

## Development Commands

```bash
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm optimize:images  # Generate optimized logo variants (WebP/AVIF)
pnpm verify:perf      # Verify all performance optimizations are in place
```

## Database Configuration

### Development Mode (Optional Database)
The app gracefully degrades when `DATABASE_URL` is not configured:
- API validates and logs samples without persisting them
- Returns mock statistics (0 similar samples, 50th percentile)
- Console warns: `⚠️ DATABASE_URL not configured - running in dev mode`

### Production Setup
To enable database persistence:
1. Copy `.env.example` to `.env.local`
2. Set `DATABASE_URL` to your PostgreSQL connection string
3. Run migrations: `npx prisma db push`
4. Seed data (optional): `npx tsx prisma/seed.ts`

**Recommended PostgreSQL Providers:**
- **Neon** (Production) - Serverless PostgreSQL
- **Supabase** (Alternative) - Free tier available
- **Local** (Development) - Install PostgreSQL locally

### Prisma Commands
```bash
npx prisma db push           # Push schema changes to database
npx prisma studio            # Open Prisma Studio GUI
npx prisma generate          # Regenerate Prisma Client
npx tsx prisma/seed.ts       # Seed database with sample data
```

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS 4.x with custom design tokens
- **UI Components**: Radix UI primitives with shadcn/ui (New York style)
- **Fonts**: Geist Sans & Geist Mono
- **Analytics**: Vercel Analytics
- **Graphics**: WebGL2 & WebGPU for volume rendering
- **Database**: PostgreSQL (Neon) with Prisma ORM
- **Internationalization**: next-intl with 10 language support
- **Data Processing**: Python tools for volume preprocessing

## Internationalization (i18n)

### Supported Languages
Based on traffic analytics, the following languages are supported:
- **English (en)** - Default language
- **Chinese Simplified (zh-CN)** - 20.99% traffic
- **Japanese (ja)** - 3.58% traffic
- **Spanish (es)** - Mexico, Colombia, Spain markets
- **Italian (it)** - 2.98% traffic
- **German (de)** - 1.59% traffic
- **French (fr)** - 1.59% traffic
- **Portuguese (pt)** - Brazil market (1.46%)
- **Polish (pl)** - 1.46% traffic
- **Russian (ru)** - 1.92% traffic

### Configuration Files
- `i18n.ts` - Main i18n configuration and locale definitions
- `middleware.ts` - Next.js middleware for route handling
- `messages/` - Translation files for each language (JSON format)
- `app/[locale]/layout.tsx` - Locale-specific layout with metadata
- `components/language-switcher.tsx` - Language selection dropdown

### URL Structure
- Default locale (English): `/`
- Other locales: `/{locale}/` (e.g., `/zh-CN/`, `/ja/`)
- Automatic language detection via middleware
- SEO-friendly with proper hreflang and canonical URLs

### Component Usage
```tsx
import { useTranslations } from 'next-intl';

function MyComponent() {
  const t = useTranslations('namespace');
  return <h1>{t('title')}</h1>;
}
```

### Translation Keys Structure
Messages are organized by namespace:
- `common` - Shared UI elements (brand, buttons, etc.)
- `navigation` - Header navigation items
- `hero` - Hero section content
- `features` - Features section
- `meta` - SEO metadata per language

## Code Architecture

### Path Aliases (tsconfig.json)
- `@/*` maps to root directory
- `@/components` for all components
- `@/lib` for utilities
- `@/components/ui` for UI primitives

### Styling System
- Design tokens defined in `app/globals.css` using OKLCH color space
- Dark theme enforced at root level (`<html className="dark">`)
- CSS variables for theming: `--background`, `--foreground`, `--primary`, etc.
- Utility classes: `.gradient-text`, `.glow-effect`, `.grid-pattern`
- cn() utility function in `lib/utils.ts` for conditional class merging

### Component Structure
Landing page (`app/page.tsx`) composed of sections:
- Header (navigation)
- HeroSection (main hero)
- FeaturesSection
- HowItWorksSection
- FAQSection
- CTASection
- Footer

### WebGL GPU Test (`app/gpu-test/page.tsx`)
- Real-time 3D volume rendering using WebGL shaders
- Custom fragment shader with ray marching algorithm
- Interactive controls: mouse drag (rotate), wheel (zoom), right-click (pan)
- Configurable shader kernel via UI textarea
- GLSL kernel function defines the 3D shape being rendered

## Build Configuration

- ESLint errors ignored during builds (`ignoreDuringBuilds: true`)
- TypeScript errors ignored during builds (`ignoreBuildErrors: true`)
- Image optimization enabled with sharp (AVIF/WebP formats)
- Cache headers configured for static assets (1 year immutable)
- Modern browserslist targeting ES2020+ browsers
- Third-party scripts deferred to improve render performance

## Ad System Configuration

### Provider Switching
The site supports dynamic ad provider switching via environment variable:

```bash
# .env or Vercel Environment Variables
NEXT_PUBLIC_AD_PROVIDER="adsterra"  # Options: 'adsense' | 'adsterra' | 'none'
```

### Quick Switch Guide
| Scenario | Action |
|----------|--------|
| AdSense suspended → Adsterra | Set `NEXT_PUBLIC_AD_PROVIDER=adsterra` → Deploy |
| AdSense restored → Switch back | Set `NEXT_PUBLIC_AD_PROVIDER=adsense` → Deploy |
| Disable all ads | Set `NEXT_PUBLIC_AD_PROVIDER=none` → Deploy |

### Ad Placements
| Location | Desktop | Mobile | Component |
|----------|---------|--------|-----------|
| Header下方 | 728×90 | 320×50 | `<HeaderAdBanner />` |
| FAQ区域 | 300×250 | 300×250 | `<FaqAdBanner />` |

### File Structure
```
components/ads/
├── types.ts          # Type definitions & config
├── ad-banner.tsx     # Unified banner component
├── adsterra-ad.tsx   # Adsterra implementation
├── adsense-ad.tsx    # AdSense implementation
├── ad-scripts.tsx    # SDK loader
└── index.ts          # Exports
```

### Usage Example
```tsx
import { AdBanner, HeaderAdBanner, FaqAdBanner } from '@/components/ads'

// Responsive header ad (auto-switches desktop/mobile)
<HeaderAdBanner />

// FAQ section ad
<FaqAdBanner className="mt-8" />

// Direct slot usage
<AdBanner slot="header-desktop" className="hidden md:flex" />
```

## UI Component Library

shadcn/ui configuration in `components.json`:
- Style: "new-york"
- Base color: "neutral"
- CSS variables enabled
- Icon library: lucide-react
- Components use Radix UI primitives with custom styling

## GEO (Generative Engine Optimization)

### Overview
The site is optimized for AI-powered search engines and LLM crawlers following GEO best practices.

### Key Implementations

#### 1. /llms.txt (Markdown Navigation for LLMs)
- **Location**: `/public/llms.txt` (plural form)
- **Purpose**: Provides LLMs with curated links to key resources in Markdown format
- **Structure**:
  - Core Tool (GPU Test, Homepage)
  - Guides (How to Use, Device Performance)
  - FAQs
  - Technical Information
  - Performance Optimization
  - Optional resources
- **UTM Tracking**: All links include `?utm_source=llms-txt` for analytics

#### 2. Markdown Mirrors
- **Page Routes**: Direct `.md` file access
- **Available Pages**:
  - `/home.md` - Homepage content in Markdown
  - `/faq.md` - FAQ content in Markdown
  - `/gpu-test.md` - GPU test guide in Markdown
  - `/how-to-use.md` - Tutorial in Markdown
- **Implementation**: Next.js route handlers in `app/{page}.md/route.ts`
- **Purpose**: Provides clean, parseable text versions for LLM consumption
- **Headers**: Served with `text/markdown` content type

#### 3. Structured Data (JSON-LD)
- **Component**: `components/schema-markup.tsx`
- **Schemas Implemented**:
  - **SoftwareApplication**: App details, features, version info
  - **FAQPage**: 8 comprehensive Q&A pairs covering common queries
  - **WebApplication**: Browser app categorization
  - **Organization**: Brand identity and social links
- **Integration**: Automatically included in all pages via root layout

#### 4. robots.txt Strategy
- **Location**: `/public/robots.txt`
- **AI Crawler Policy**:
  - âœ… **Allow Retrieval**: Claude-Search, Perplexity-User, ChatGPT-User (user-triggered)
  - âŒ **Block Training**: GPTBot, ClaudeBot, Google-Extended, CCBot (model training)
  - âœ… **Traditional Search**: Googlebot, Bingbot (fully allowed)
- **Sitemap**: References `/sitemap.xml`

#### 5. Content Optimization
- **H1 Tags**: Clear, keyword-rich headings on all pages
- **TL;DR Elements**: Key benefits displayed upfront in Hero section
- **FAQ Structure**: 
  - Comprehensive Q&A section with accordion UI
  - JSON-LD structured data for rich snippets
  - Covers: "What is BM?", "CPU vs GPU", "How to optimize", "Why GPU heats up", etc.
- **Information Atomicity**: Each page focuses on single topic

### Analytics & Monitoring

**Tracking Implementation**:
- All `/llms.txt` links tagged with `utm_source=llms-txt`
- Monitor AI crawler traffic in server logs by User-Agent
- Track conversion from LLM referrals

**Key Metrics to Monitor**:
- Citation Rate: How often AI answers include our links
- Answer Coverage: % of core questions covered in AI responses
- LLM Referral Traffic: Visits from `utm_source=llms-txt`

### Maintenance

**Regular Updates**:
- Update `/llms.txt` when adding new pages or major features
- Keep FAQ schema in sync with actual FAQ content
- Monitor AI crawler logs for new user agents
- Refresh Markdown mirrors when content changes significantly

**Best Practices**:
- Maintain clean, parseable Markdown versions
- Keep JSON-LD schemas accurate and complete
- Update robots.txt for new AI crawlers as they emerge
- Ensure all key content is accessible via Markdown API

## Volume Data Preprocessing (MVP2)

The project includes Python tools for preprocessing medical imaging volumes for WebGL/WebGPU rendering.

### Tools Location
- **Directory**: `tools/`
- **Main Script**: `prep_volume.py` - Volume data converter and processor
- **Download Script**: `download_samples.py` - Sample dataset downloader
- **Batch Script**: `batch_process.sh` - Batch processing automation

### Quick Start
```bash
cd tools

# Install dependencies
pip install -r requirements.txt

# Download sample dataset
python download_samples.py -d ct-head -o ./datasets

# Process volume
python prep_volume.py \
  --input datasets/ct-head/CThead.nrrd \
  --output ../public/cdn/scenes/ct-head/ \
  --scene-id ct-head \
  --spacing 1.0,1.0,1.0 \
  --bit-depth 16
```

### Features
- **Multi-format Support**: DICOM, NRRD, NIfTI, raw binary
- **Smart Normalization**: Percentile-based clipping (1st-99th by default)
- **Flexible Quantization**: uint16 (high quality) or uint8 (bandwidth optimized)
- **WebGL-Compatible Output**: NPZ format with proper metadata
- **Reference Generation**: Camera, transfer function, and scene metadata

### Output Structure
```
public/cdn/scenes/{scene-id}/
â”œâ”€â”€ volume.npz                    # Compressed volume data (uint16/uint8)
â”œâ”€â”€ scene.json                    # Scene metadata
â”œâ”€â”€ camera/
â”‚   â””â”€â”€ cam-std-001.json         # Camera configuration
â”œâ”€â”€ tf/
â”‚   â””â”€â”€ {tf-id}.json             # Transfer function
â””â”€â”€ reference/
    â””â”€â”€ cam-std-001_tf-v1.png    # Reference render
```

### Documentation
- `tools/README.md` - Comprehensive documentation
- `tools/QUICKSTART.md` - 5-minute quick start guide
- `tools/config.example.json` - Configuration file template

## Performance Optimization

### Image Optimization
- **Optimized Logo Component**: `components/optimized-logo.tsx` serves responsive images
- **Format Strategy**: AVIF (primary) â†’ WebP (fallback) â†’ PNG (legacy)
- **Size Variants**:
  - `logo-32.avif/webp/png` - For header/footer (1.4KB/1.1KB/1.6KB)
  - `logo-192.avif/webp` - For PWA/larger displays (7.3KB/6.4KB)
  - Original `logo.png` (333KB) kept for compatibility
- **Regeneration**: Run `pnpm optimize:images` to regenerate from source

### JavaScript Optimization
- **Browserslist Config**: `.browserslistrc` targets ES2020+ browsers
- **Polyfills Eliminated**: Array.at, flat, flatMap, Object.fromEntries, String.trim*
- **Target Browsers**: Chrome 85+, Firefox 79+, Safari 14+, iOS 14+

### Network Optimization
- **Cache Headers**: 1-year immutable cache for static assets via `next.config.mjs`
- **Third-Party Scripts**: Google Analytics and AdSense deferred (not async)
- **Image Formats**: Next.js configured for AVIF/WebP with sharp

### Performance Metrics
- **Logo Savings**: ~332KB â†’ ~1-7KB (98% reduction)
- **JS Bundle Size**: Reduced by eliminating ~12KB of polyfills
- **Render Blocking**: Eliminated via script deferral
- **Cache Hit Rate**: Improved with long-lived immutable headers

## MVP2: Volume Rendering System

### Overview
MVP2 extends the GPU benchmark with real volume rendering capabilities, SSIM quality comparison, and methodology reproducibility.

### Core Features
- **Volume Rendering**: WebGL2 & WebGPU ray marching for medical/scientific data
- **SSIM Quality Metric**: Structural Similarity Index for render quality assessment
- **Public Datasets**: CT-Head, Bunny-Volume with reference images
- **Methodology Export**: Download camera.json and tf.json for reproducibility
- **Quality Presets**: Low/Medium/High/Reference rendering modes

### Key Components

#### Database Schema
```
scenes                - Volume/SDF scene definitions
transfer_functions    - Color/opacity mappings
camera_poses         - Predefined viewpoints
references           - Ground truth images for SSIM
samples (extended)   - Volume rendering metrics
```

#### API Routes
```
GET /api/scenes                - List all scenes
GET /api/scenes/:id           - Scene details
GET /api/scenes/:id/references - Reference images
```

#### Frontend Components
- **SceneSelector** - Scene selection dropdown
- **QualityPresetSelector** - Quality mode selector
- **SSIMCard** - SSIM display with progress bar
- **ReferenceComparisonModal** - Side-by-side comparison with heatmap
- **MethodologyDownload** - Export JSON files

#### Rendering Pipeline
- **WebGL2**: 3D texture (R16UI) with GLSL ray marching
- **WebGPU**: 3D texture (r16uint) with WGSL ray marching
- **Transfer Functions**: 1D LUT for color mapping
- **Camera System**: Predefined poses with JSON export

#### SSIM Implementation
- **Web Worker**: Non-blocking calculation
- **Algorithm**: 11Ã—11 Gaussian window (Ïƒ=1.5)
- **Downsampling**: Auto-resize to 512px for performance
- **Heatmap**: Jet/Inferno colormaps for difference visualization

#### Data Preprocessing (Python)
- **prep_volume.py**: DICOM/NRRD/NIfTI â†’ NPZ converter
- **download_samples.py**: Stanford dataset downloader
- **batch_process.sh**: Batch automation
- **Formats**: Uint8/Uint16 with scale/offset normalization

### Analytics Events
```typescript
trackSceneSelect(sceneId, sceneType)
trackVolumeLoaded(sceneId, loadTime, dataSize)
trackSSIMCalculation(sceneId, ssimValue, calcTime)
trackSSIMSkipped(sceneId, reason)
trackMethodologyDownload(sceneId, fileType)
```

### File Structure
```
lib/
â”œâ”€â”€ types/
â”‚   â”œâ”€â”€ volume.ts              # Core VolumeData types (CANONICAL)
â”‚   â””â”€â”€ volume-rendering.ts    # Scene/TF/Camera types
â”œâ”€â”€ utils/
â”‚   â”œâ”€â”€ loadNpz.ts              # NPZ parser
â”‚   â”œâ”€â”€ buildTfLut.ts           # Transfer function LUT
â”‚   â”œâ”€â”€ qualityPresets.ts       # Quality configs
â”‚   â””â”€â”€ ssim.ts                 # SSIM utilities
â”œâ”€â”€ webgl/volumeTexture.ts      # WebGL2 3D textures
â”œâ”€â”€ webgpu/volumeTexture.ts     # WebGPU 3D textures
â”œâ”€â”€ rendering/
â”‚   â”œâ”€â”€ raySetup.ts             # Camera & ray utils
â”‚   â””â”€â”€ transferFunction.ts     # TF presets
â””â”€â”€ hooks/useSSIM.tsx           # React SSIM hook

workers/ssim.worker.ts          # SSIM Web Worker
shaders/volume-raymarch.{frag,wgsl}  # Ray marching shaders
tools/prep_volume.py            # Data preprocessing
```

### Important Type Definitions

**VolumeData Interface (lib/types/volume.ts)**
This is the **canonical** VolumeData interface returned by `loadNpz()`:
```typescript
interface VolumeData {
  volume: Uint16Array;           // â† Use "volume" property
  dim: Int32Array;               // â† TypedArray format
  spacing: Float32Array;         // â† TypedArray format
  scale: number;
  offset: number;
}
```

**âš ï¸ Important:** When using `loadNpz()` data in components:
- Access volume data via `result.volume` (NOT `result.data`)
- Convert TypedArrays to tuples if needed: `Array.from(result.dim) as [number, number, number]`
- See `docs/MVP/VOLUME_LOADING_BUG_FIX.md` for migration guide

### Quick Start (MVP2)
```bash
# Database setup (already done)
npx prisma db push
npx tsx prisma/seed.ts

# Download sample data
cd tools
python download_samples.py -d ct-head -o ./datasets

# Process volume
python prep_volume.py \
  --input datasets/ct-head/CThead.nrrd \
  --output ../public/cdn/scenes/ct-head/ \
  --scene-id ct-head \
  --spacing 1.0,1.0,2.0 \
  --bit-depth 16

# Development
pnpm dev
```

### Documentation
- **docs/MVP/MVP2_DEPLOYMENT_SUMMARY.md** - Complete implementation summary
- **docs/MVP/MVP2_INDEX.md** - Master documentation index
- **docs/MVP/MVP2_SETUP_GUIDE.md** - Quick reference
- **docs/SSIM_IMPLEMENTATION.md** - SSIM usage guide
- **docs/VOLUME_PREPROCESSING.md** - Data pipeline guide
- **tools/README.md** - Python tools documentation

### Performance Targets (MVP2)
- NPZ Load (256Â³): < 1s
- SSIM Calculation: < 100ms
- 3D Texture Upload: < 200ms
- Ray Marching (High): 30-60 FPS

