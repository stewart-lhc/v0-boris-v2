# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 14 application featuring a WebGL-based Volume Shader GPU performance test. The project is auto-synced with v0.app and deployed on Vercel.

## Development Commands

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS 4.x with custom design tokens
- **UI Components**: Radix UI primitives with shadcn/ui (New York style)
- **Fonts**: Geist Sans & Geist Mono
- **Analytics**: Vercel Analytics
- **Graphics**: WebGL for volume rendering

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
- Images unoptimized (`unoptimized: true`)

## UI Component Library

shadcn/ui configuration in `components.json`:
- Style: "new-york"
- Base color: "neutral"
- CSS variables enabled
- Icon library: lucide-react
- Components use Radix UI primitives with custom styling