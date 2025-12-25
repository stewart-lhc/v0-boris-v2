import { NextResponse } from 'next/server'

const content = `# How to Use Volume Shader BM

## Complete Tutorial & Optimization Guide

Learn how to benchmark your GPU, interpret results, and optimize performance settings.

## Getting Started

### Step 1: Access the Benchmark
Visit https://www.volumeshader.dev/en/gpu-test in a WebGL-supported browser.

### Step 2: Choose a Preset
Select a performance preset based on your GPU:
- **Integrated GPU / Mobile**: Start with Ultra Low
- **Entry GPU (GTX 1650)**: Try Low or Balanced
- **Mid-range (RTX 3060)**: Start with Balanced
- **High-end (RTX 4070+)**: Try High or Very High

### Step 3: Start Testing
Click "Start Benchmark" and let it run for 30-60 seconds to get stable metrics.

### Step 4: Monitor Performance
Watch the FPS counter and frame time overlay:
- Target: 30+ FPS for smooth rendering
- Stable frame time = consistent performance

### Step 5: Adjust Settings
If performance is too low:
- Lower the preset
- Reduce Resolution Scale
- Decrease Kernel Iterations
- Increase Step Size

### Step 6: Export Results
Click "Export" to save CSV with all performance data for comparison.

## Understanding Settings

### Kernel Iterations (1-15)
- What it does: Controls fractal calculation detail
- Higher value: More detailed geometry, lower FPS
- Lower value: Simpler rendering, higher FPS
- Recommended: 2-4 for modest GPUs, 7-10 for high-end

### Step Size (0.0005-0.01)
- What it does: Ray marching sampling distance
- Lower value: More accurate intersections, slower
- Higher value: Faster rendering, may miss details
- Recommended: 0.004-0.008 for balance

### Resolution Scale (0.25x-2.0x)
- What it does: Render resolution multiplier
- Lower value: Improves FPS significantly
- Higher value: Sharper image, heavy GPU load
- Recommended: 0.5x-0.75x for weak GPUs, 1.0x-1.3x for strong

### Zoom (0.5x-3.0x)
- What it does: Camera distance from fractal
- Does not significantly affect FPS
- Adjust for preferred viewing angle

## Performance Optimization

### For Low-End GPUs
1. Use Ultra Low preset
2. Set Resolution Scale to 0.25x-0.5x
3. Kernel Iterations: 2-3
4. Step Size: 0.006-0.008
5. Close all background apps

### For Mid-Range GPUs
1. Start with Balanced preset
2. Resolution Scale: 0.75x-1.0x
3. Kernel Iterations: 4-6
4. Step Size: 0.002-0.004
5. Monitor GPU temperature

### For High-End GPUs
1. Try High or Very High preset
2. Resolution Scale: 1.0x-1.6x
3. Kernel Iterations: 7-12
4. Step Size: 0.0008-0.002
5. Push limits for maximum stress test

## Browser Optimization

### Chrome (Recommended)
- Enable hardware acceleration: chrome://settings → System
- Close unused tabs
- Disable extensions during testing

### Firefox
- Enable WebGL: about:config → webgl.force-enabled = true
- Turn off Firefox Tracking Protection temporarily

### Safari
- Ensure WebGL is enabled in Develop menu
- Use latest macOS/iOS version

### Edge
- Same settings as Chrome (Chromium-based)
- Update to latest version

## Interpreting Results

### FPS Metrics
- **60+ FPS**: Excellent GPU performance for this workload
- **45-60 FPS**: Very good, smooth rendering
- **30-45 FPS**: Adequate, minor stuttering possible
- **<30 FPS**: Consider reducing settings

### Frame Time
- **<16ms**: 60+ FPS capability
- **16-22ms**: 45-60 FPS range
- **22-33ms**: 30-45 FPS range
- **>33ms**: <30 FPS, reduce settings

### Stability (Min/Max FPS)
- **Narrow range** (e.g., 58-62 FPS): Very stable
- **Wide range** (e.g., 30-60 FPS): Inconsistent, thermal throttling possible

## Common Issues

### WebGL Not Supported
- Update browser to latest version
- Check GPU drivers
- Enable hardware acceleration
- Try different browser

### Low FPS
- Reduce all settings to minimum
- Close background applications
- Update GPU drivers
- Check GPU isn't thermal throttling

### GPU Overheating
- Normal during stress testing
- Ensure proper case ventilation
- Clean dust from GPU fans
- Reduce preset quality
- Take breaks between tests

### Inconsistent Results
- Close all other applications
- Run multiple tests and average
- Ensure GPU isn't throttling
- Check for background updates

## Best Practices

1. **Consistent Testing**: Use same preset across devices
2. **Warm-up**: Let benchmark run 10-20 seconds before recording
3. **Multiple Runs**: Test 3-5 times and average results
4. **Document Settings**: Export CSV to track configurations
5. **Compare Fairly**: Same resolution scale and iterations

## Advanced Tips

### Maximizing FPS
- Set Resolution Scale to 0.25x
- Kernel Iterations: 1-2
- Step Size: 0.01 (maximum)
- Close all apps
- Overclock GPU (if experienced)

### Maximizing Visual Quality
- Resolution Scale: 1.5x-2.0x
- Kernel Iterations: 12-15
- Step Size: 0.0005-0.0008
- Accept lower FPS
- High-end GPU required

### Stress Testing
- Use Very High preset
- Run for 5-10 minutes
- Monitor temperatures with GPU-Z or MSI Afterburner
- Check for thermal throttling
- Ensure temps stay under 85°C

## Sharing Results

### Social Media
Click social buttons to share:
- Facebook: Opens share dialog
- X (Twitter): Pre-filled tweet with FPS
- Instagram/TikTok: Copies link to clipboard

### CSV Export
Downloaded file includes:
- FPS average, min, max
- Frame time
- GPU model
- All render settings
- Date/time

### Comparing Results
Visit /devices to see 30+ GPU benchmarks for reference.

---
Start testing: https://www.volumeshader.dev/en/gpu-test
View FAQ: https://www.volumeshader.dev/en/faq.md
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