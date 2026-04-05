import { NextResponse } from 'next/server'

const content = `# Volume Shader GPU Benchmark

## Interactive WebGL Performance Test

Real-time GPU benchmark using volume shader rendering with Mandelbulb fractals through ray marching algorithms.

## Controls

- **Mouse Drag**: Rotate camera
- **Scroll**: Zoom in/out
- **Touch**: Drag to rotate, pinch to zoom

## Performance Presets

### Ultra Low
- Kernel Iterations: 2
- Step Size: 0.008
- Resolution Scale: 0.25x
- Best for: Integrated GPUs, older mobile devices

### Low
- Kernel Iterations: 4
- Step Size: 0.004
- Resolution Scale: 0.75x
- Best for: Entry-level GPUs

### Balanced (Default)
- Kernel Iterations: 5
- Step Size: 0.002
- Resolution Scale: 0.95x
- Best for: Mid-range GPUs

### High
- Kernel Iterations: 7
- Step Size: 0.001
- Resolution Scale: 1.3x
- Best for: High-end GPUs

### Very High
- Kernel Iterations: 10
- Step Size: 0.0008
- Resolution Scale: 1.6x
- Best for: Flagship GPUs (RTX 4080/4090)

## Advanced Settings

### Kernel Iterations
Controls fractal detail level. Higher = more detail but lower FPS.
Range: 1-15

### Step Size
Ray marching sampling stride. Lower = more accurate but slower.
Range: 0.0005-0.01

### Resolution Scale
Render resolution multiplier. Higher = sharper but heavier.
Range: 0.25x-2.0x

### Zoom
Camera distance from fractal. Adjustable 0.5x-3.0x.

## Metrics Explained

### FPS (Frames Per Second)
Average frame rate. Higher is better.
- 60+ FPS: Excellent
- 30-60 FPS: Good
- <30 FPS: Consider lower preset

### Frame Time (ms)
Time to render each frame. Lower is better.
- <16ms: 60+ FPS
- 16-33ms: 30-60 FPS
- >33ms: <30 FPS

### FPS Min/Max
Performance stability indicator. Closer values = steadier performance.

## How It Works

The benchmark uses WebGL fragment shaders to ray-march a Mandelbulb fractal:

1. Each pixel traces a ray through 3D space
2. Ray evaluates fractal kernel at each step
3. Detects surface intersections
4. Calculates lighting and color
5. Renders final pixel

This process runs on GPU parallel cores, stress-testing shader performance.

## Optimization Tips

1. **Start Low**: Begin with Ultra Low preset
2. **Monitor FPS**: Aim for stable 30+ FPS
3. **Close Apps**: Shut down background applications
4. **Update Drivers**: Ensure latest GPU drivers
5. **Use Chrome/Edge**: Best WebGL performance
6. **Cool GPU**: Ensure proper ventilation

## Technical Details

- **Rendering Method**: Ray marching with distance estimation
- **Shader Type**: GLSL ES 1.0 fragment shader
- **Base Resolution**: 1024×1024 pixels
- **Max Ray Steps**: 1000 iterations
- **Lighting**: Phong shading with diffuse/ambient

## Export Results

Click "Export" to download CSV with:
- FPS average, min, max
- Frame time (ms)
- GPU information
- All render parameters
- Timestamp

## Troubleshooting

**Low FPS?**
- Reduce preset to Ultra Low or Low
- Lower Resolution Scale to 0.5x
- Reduce Kernel Iterations to 2-4
- Close other browser tabs

**GPU getting hot?**
- Normal for stress testing
- Ensure proper cooling
- Reduce preset quality
- Take breaks between tests

**WebGL Error?**
- Update browser to latest version
- Enable hardware acceleration
- Update GPU drivers
- Try different browser

---
View FAQ: https://www.volumeshader.dev/en/faq.md
Compare devices: https://www.volumeshader.dev/en/devices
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