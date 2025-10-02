# WebGPU Canvas Configuration & Backend Detection

This module provides comprehensive utilities for WebGPU canvas management and graphics backend detection.

## Features

- **Canvas Configuration**: Automated WebGPU canvas setup with optimal settings
- **Backend Detection**: Intelligent inference of graphics APIs (Metal, D3D11/D3D12, Vulkan, OpenGL)
- **ANGLE Parsing**: Analysis of ANGLE renderer strings for detailed backend information
- **Error Handling**: Comprehensive error management and fallback strategies
- **Performance Optimization**: High-performance adapter selection and configuration

## Usage

### Basic Canvas Configuration

```typescript
import { configureCanvas, guessBackendFromWgpu } from '@/lib/webgpu';

const canvas = document.getElementById('webgpu-canvas') as HTMLCanvasElement;
const adapter = await navigator.gpu.requestAdapter();
const device = await adapter.requestDevice();

// Configure canvas with optimal settings
const { context, format } = configureCanvas(device, canvas);

// Detect graphics backend
const backend = guessBackendFromWgpu();
console.log(`Running on ${backend} backend`);
```

### Complete WebGPU Initialization

```typescript
import { initializeWebGPUCanvas, getGraphicsInfo } from '@/lib/webgpu';

const canvas = document.getElementById('gpu-test') as HTMLCanvasElement;

// Initialize WebGPU with full error handling
const config = await initializeWebGPUCanvas(canvas);
if (config) {
  console.log('WebGPU initialized successfully');

  // Get comprehensive graphics information
  const info = getGraphicsInfo();
  console.log(`Backend: ${info.backend} (${info.confidence} confidence)`);
  console.log('Details:', info.details);
}
```

### High-Performance Setup

```typescript
import { setupHighPerformanceCanvas } from '@/lib/webgpu';

const canvas = document.getElementById('performance-test') as HTMLCanvasElement;

const result = await setupHighPerformanceCanvas(canvas, {
  preferHighPerformance: true,
  enableDebug: false
});

if (result) {
  const { config, device, adapter } = result;
  // Use the configured WebGPU context for rendering
}
```

## API Reference

### Core Functions

#### `configureCanvas(device: GPUDevice, canvas: HTMLCanvasElement): CanvasConfig`

Configures a WebGPU canvas with optimal settings.

- **Parameters**:
  - `device`: WebGPU device instance
  - `canvas`: HTML canvas element
- **Returns**: Object with `context` and `format`
- **Throws**: Error if WebGPU is not supported

#### `guessBackendFromWgpu(): GraphicsBackend`

Infers graphics backend based on platform detection.

- **Returns**: Most likely graphics backend (`Metal`, `D3D11`, `D3D12`, `Vulkan`, `OpenGL`, `Unknown`)

#### `guessBackendFromAngle(renderer: string): GraphicsBackend`

Parses ANGLE renderer string to extract backend information.

- **Parameters**:
  - `renderer`: GL_RENDERER string from WebGL context
- **Returns**: Detected graphics backend

#### `detectGraphicsBackend(angleRenderer?: string)`

Comprehensive backend detection combining multiple methods.

- **Parameters**:
  - `angleRenderer`: Optional ANGLE renderer string
- **Returns**: Object with `backend`, `confidence`, and `sources`

### Helper Functions

#### `initializeWebGPUCanvas(canvas: HTMLCanvasElement): Promise<CanvasConfig | null>`

Complete WebGPU initialization with error handling.

#### `getGraphicsInfo()`

Get comprehensive graphics backend information.

#### `setupHighPerformanceCanvas(canvas, options)`

Performance-oriented canvas setup with detailed logging.

## Graphics Backend Detection

The system uses multiple detection strategies:

### Platform Detection (`guessBackendFromWgpu`)
- **macOS/iOS** → Metal
- **Windows 10+** → D3D12
- **Windows (older)** → D3D11
- **Linux** → Vulkan
- **Android** → Vulkan
- **ChromeOS** → Vulkan

### ANGLE String Parsing (`guessBackendFromAngle`)

Supports parsing of common ANGLE renderer patterns:

```
ANGLE (NVIDIA GeForce RTX 3080) Direct3D11 vs_5_0 ps_5_0 → D3D11
ANGLE (Apple, Apple M1 Pro, OpenGL 4.1) → OpenGL
ANGLE (Intel UHD Graphics) Vulkan → Vulkan
```

### Combined Detection (`detectGraphicsBackend`)

Provides confidence levels:
- **High**: Both methods agree
- **Medium**: ANGLE detection available
- **Low**: Platform detection only
- **None**: No detection possible

## Configuration Options

### Canvas Configuration
- **Format**: Uses `navigator.gpu.getPreferredCanvasFormat()`
- **Alpha Mode**: `premultiplied` for better performance
- **Color Space**: `srgb` standard
- **Usage**: `RENDER_ATTACHMENT` for rendering operations

### Performance Options
- **Power Preference**: `high-performance` or `low-power`
- **Debug Features**: Optional shader debugging capabilities
- **Resource Limits**: Conservative limits for compatibility

## Error Handling

The module includes comprehensive error handling:
- WebGPU availability checks
- Adapter/device availability validation
- Canvas context creation verification
- Graceful fallbacks for unsupported features

## TypeScript Support

Full TypeScript support with proper type definitions:
- Complete WebGPU interface declarations
- Strict type checking for all parameters
- IntelliSense support for all functions

## Browser Compatibility

- Chrome 113+ (stable WebGPU support)
- Edge 113+
- Safari 16.4+ (experimental)
- Firefox (behind flag)

## Integration with Existing GPU Test

This module is designed to integrate seamlessly with the existing GPU performance test in `app/gpu-test/page.tsx`. The utilities can be used to:

1. Initialize WebGPU canvas alongside WebGL
2. Detect and display graphics backend information
3. Provide performance insights for optimization
4. Handle cross-platform compatibility issues

## Performance Considerations

- **Lazy Loading**: Types are imported only when needed
- **Error Boundaries**: Prevents crashes in unsupported browsers
- **Resource Management**: Proper cleanup and disposal patterns
- **Memory Efficiency**: Minimal memory footprint for detection logic