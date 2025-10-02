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

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS 4.x with custom design tokens
- **UI Components**: Radix UI primitives with shadcn/ui (New York style)
- **Fonts**: Geist Sans & Geist Mono
- **Analytics**: Vercel Analytics
- **Graphics**: WebGL for volume rendering
- **Internationalization**: next-intl with 10 language support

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
  - ✅ **Allow Retrieval**: Claude-Search, Perplexity-User, ChatGPT-User (user-triggered)
  - ❌ **Block Training**: GPTBot, ClaudeBot, Google-Extended, CCBot (model training)
  - ✅ **Traditional Search**: Googlebot, Bingbot (fully allowed)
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

## Performance Optimization

### Image Optimization
- **Optimized Logo Component**: `components/optimized-logo.tsx` serves responsive images
- **Format Strategy**: AVIF (primary) → WebP (fallback) → PNG (legacy)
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
- **Logo Savings**: ~332KB → ~1-7KB (98% reduction)
- **JS Bundle Size**: Reduced by eliminating ~12KB of polyfills
- **Render Blocking**: Eliminated via script deferral
- **Cache Hit Rate**: Improved with long-lived immutable headers