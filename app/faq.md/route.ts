import { NextResponse } from 'next/server'

const content = `# Volume Shader BM - Frequently Asked Questions

## What is Volume Shader BM?

Volume Shader BM is a free browser-based GPU benchmark tool that tests graphics card performance using real-time WebGL volume rendering. It measures FPS and frame time while rendering a 3D Mandelbulb fractal. BM stands for 'benchmark,' which evaluates GPU performance by rendering complex volumetric fractals using WebGL technology.

## Does Volume Shader run on CPU or GPU?

Volume Shader runs exclusively on your GPU (Graphics Processing Unit), not on the CPU. The benchmark uses WebGL fragment shaders that execute directly on the graphics card's parallel processing cores. While the CPU handles basic coordination and input, all intensive rendering computations happen on the GPU.

## How to make Volume Shader BM fast?

To make Volume Shader BM run faster:
- Start with the 'Ultra Low' or 'Low' preset
- Reduce Kernel Iterations (controls detail level)
- Increase Step Size (sampling stride)
- Lower Resolution Scale to improve FPS
- Close other GPU-intensive applications and browser tabs
- Ensure GPU drivers are updated to latest version
- For laptops: use high-performance power mode and plug into AC power

## How to make Volume Shader no lag?

To eliminate lag:
- Select a lower preset (Ultra Low or Low)
- Reduce Kernel Iterations to 2-4
- Increase Step Size to 0.004-0.008
- Lower Resolution Scale to 0.25-0.75
- Close all background applications
- Update graphics drivers
- Enable hardware acceleration in browser settings
- Aim for stable 30+ FPS for smooth performance

## What's the difference between GPU and CPU rendering?

GPU rendering uses parallel processing across thousands of cores to handle graphics workloads efficiently. CPU rendering uses fewer, more powerful cores better suited for sequential tasks. Volume Shader exclusively uses GPU rendering because volumetric ray marching requires massive parallel computation. A typical GPU can render complex shaders 10-100x faster than CPU-based rendering.

## Why does my GPU get hot during the benchmark?

Volume Shader BM intentionally stress-tests your GPU by rendering complex 3D fractals, which pushes your graphics card to work at high capacity. This is normal and safe - modern GPUs have built-in thermal protection. Ensure proper ventilation, clean dust from cooling fans, and monitor temperatures. Consider reducing preset quality if temperatures concern you.

## How accurate is the Volume Shader benchmark?

Volume Shader provides accurate GPU performance metrics for WebGL workloads, measuring real-time frame rates and render times. However, results vary based on browser efficiency, driver versions, and background processes. For consistent benchmarking, use the same preset across devices and close background apps.

## What browsers are supported?

Volume Shader works in modern browsers that support WebGL, including:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Do I need a powerful GPU?

Volume Shader works with most modern GPUs that support WebGL. The tool adjusts complexity based on your hardware capabilities. Even integrated GPUs can run the Ultra Low preset.

---
For interactive GPU testing, visit: https://www.volumeshader.dev/en/gpu-test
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