import { NextResponse } from 'next/server'

const content = `# Volume Shader BM - GPU Benchmark Tool

## Overview

Volume Shader BM is a free, browser-based GPU performance testing tool that uses WebGL 3D volume rendering to benchmark graphics card capabilities. No downloads or installations required.

## What is Volume Shader BM?

A GPU benchmark tool that measures your graphics card's rendering performance through real-time 3D volumetric fractals. "BM" stands for "benchmark" - a standardized test to evaluate GPU capabilities using WebGL fragment shaders.

## Key Features

- **Real-time 3D Rendering**: Mandelbulb fractal volume rendering
- **GPU Metrics**: FPS, frame time, min/max stability tracking
- **Interactive Controls**: Mouse drag to rotate, scroll to zoom
- **Performance Presets**: Ultra Low to Very High settings
- **Export & Share**: CSV export and social media sharing
- **Cross-Platform**: Works on desktop and mobile browsers

## How It Works

Each pixel on your screen traces a ray through 3D space using ray marching algorithms. This GPU-intensive process stress-tests your graphics card's parallel processing capabilities, providing real-time performance metrics.

## Performance Tiers

- **Ultra**: 60+ FPS on Very High (RTX 4090, RX 7900 XTX)
- **High**: 45+ FPS on High (RTX 4070, RTX 3080)
- **Medium**: 30+ FPS on Balanced (RTX 3060 Ti, GTX 1660 Ti)
- **Entry**: 30+ FPS on Ultra Low (Integrated GPUs, mobile)

## Quick Start

1. Visit /gpu-test
2. Choose a preset (Ultra Low to Very High)
3. Click "Start Benchmark"
4. Let run 30-60 seconds for stable readings
5. Export results or share on social media

## Browser Compatibility

- ✓ Chrome (recommended)
- ✓ Firefox
- ✓ Safari (macOS/iOS)
- ✓ Edge
- Requires WebGL 1.0 support

## Privacy & Data

- All tests run locally in your browser
- No GPU data stored on servers
- Optional result sharing with user consent
- No tracking cookies (Vercel Analytics only)

---
Start testing: https://www.volumeshader.dev/en/gpu-test
`

export async function GET() {
  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}