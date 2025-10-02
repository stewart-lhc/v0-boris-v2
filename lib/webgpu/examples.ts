/**
 * WebGPU Canvas Configuration Examples
 *
 * This file demonstrates how to use the WebGPU canvas utilities.
 * These examples can be integrated into your WebGL/WebGPU test page.
 */

import './types'; // Import WebGPU type definitions
import {
  configureCanvas,
  guessBackendFromWgpu,
  guessBackendFromAngle,
  detectGraphicsBackend,
  type CanvasConfig,
  type GraphicsBackend
} from './canvas';

/**
 * Example: Initialize WebGPU canvas with error handling
 */
export async function initializeWebGPUCanvas(canvas: HTMLCanvasElement): Promise<CanvasConfig | null> {
  try {
    // Check WebGPU support
    if (!navigator.gpu) {
      console.warn('WebGPU not supported in this browser');
      return null;
    }

    // Request GPU adapter
    const adapter = await navigator.gpu.requestAdapter({
      powerPreference: 'high-performance'
    });

    if (!adapter) {
      console.warn('No WebGPU adapter found');
      return null;
    }

    // Request device
    const device = await adapter.requestDevice({
      requiredFeatures: [],
      requiredLimits: {}
    });

    // Configure canvas
    const config = configureCanvas(device, canvas);

    console.log('WebGPU canvas configured successfully:', {
      format: config.format,
      backend: guessBackendFromWgpu()
    });

    return config;
  } catch (error) {
    console.error('Failed to initialize WebGPU:', error);
    return null;
  }
}

/**
 * Example: Detect graphics backend with comprehensive information
 */
export function getGraphicsInfo(): {
  backend: GraphicsBackend;
  confidence: string;
  details: Record<string, any>;
} {
  // Get WebGL renderer info for ANGLE detection
  let angleRenderer = '';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        angleRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '';
      }
    }
  } catch (error) {
    console.warn('Could not get WebGL renderer info:', error);
  }

  // Comprehensive backend detection
  const detection = detectGraphicsBackend(angleRenderer);

  return {
    backend: detection.backend,
    confidence: detection.confidence,
    details: {
      platform: navigator.platform,
      userAgent: navigator.userAgent,
      angleRenderer,
      webgpuSupported: !!navigator.gpu,
      sources: detection.sources
    }
  };
}

/**
 * Example: Performance-oriented canvas setup
 */
export async function setupHighPerformanceCanvas(
  canvas: HTMLCanvasElement,
  options: {
    preferHighPerformance?: boolean;
    enableDebug?: boolean;
  } = {}
): Promise<{
  config: CanvasConfig;
  device: GPUDevice;
  adapter: GPUAdapter;
} | null> {
  try {
    const { preferHighPerformance = true, enableDebug = false } = options;

    // Request high-performance adapter
    const adapter = await (navigator as any).gpu?.requestAdapter({
      powerPreference: preferHighPerformance ? 'high-performance' : 'low-power'
    });

    if (!adapter) {
      throw new Error('No suitable WebGPU adapter found');
    }

    // Log adapter info
    const info = await adapter.requestAdapterInfo();
    console.log('WebGPU Adapter Info:', {
      vendor: info.vendor,
      architecture: info.architecture,
      device: info.device,
      description: info.description
    });

    // Request device with optional debug features
    const requiredFeatures: GPUFeatureName[] = [];
    if (enableDebug && adapter.features.has('shader-f16')) {
      requiredFeatures.push('shader-f16');
    }

    const device = await adapter.requestDevice({
      requiredFeatures,
      requiredLimits: {
        maxTextureDimension2D: 2048,
        maxBindGroups: 4
      }
    });

    // Set up error handling
    device.addEventListener('uncapturederror', (event: any) => {
      console.error('WebGPU uncaptured error:', event.error);
    });

    // Configure canvas
    const config = configureCanvas(device, canvas);

    // Log graphics backend info
    const graphicsInfo = getGraphicsInfo();
    console.log('Graphics Backend Detection:', graphicsInfo);

    return { config, device, adapter };
  } catch (error) {
    console.error('High-performance canvas setup failed:', error);
    return null;
  }
}