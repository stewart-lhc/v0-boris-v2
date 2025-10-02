/**
 * WebGPU Canvas Configuration and Backend Detection
 *
 * This module provides utilities for:
 * - Configuring WebGPU canvas context
 * - Inferring graphics backend from platform and GPU info
 * - Parsing ANGLE renderer strings
 */

import './types'; // Import WebGPU type definitions

export interface CanvasConfig {
  context: GPUCanvasContext;
  format: GPUTextureFormat;
}

export type GraphicsBackend =
  | 'Metal'
  | 'D3D11'
  | 'D3D12'
  | 'Vulkan'
  | 'OpenGL'
  | 'Unknown';

/**
 * Configure WebGPU canvas with optimal settings
 * @param device - WebGPU device instance
 * @param canvas - HTML canvas element
 * @returns Canvas context and preferred format
 * @throws Error if WebGPU is not supported or configuration fails
 */
export function configureCanvas(device: GPUDevice, canvas: HTMLCanvasElement): CanvasConfig {
  try {
    // Get WebGPU context from canvas
    const context = canvas.getContext('webgpu');
    if (!context) {
      throw new Error('WebGPU context not supported. Please ensure your browser supports WebGPU.');
    }

    // Get preferred canvas format for optimal performance
    const format = (navigator as any).gpu?.getPreferredCanvasFormat() || 'bgra8unorm';

    // Configure canvas with optimal settings
    context.configure({
      device,
      format,
      alphaMode: 'premultiplied', // Better performance for most use cases
      colorSpace: 'srgb', // Standard color space
      usage: GPUTextureUsage.RENDER_ATTACHMENT, // For rendering operations
    });

    return { context, format };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error occurred';
    throw new Error(`Failed to configure WebGPU canvas: ${message}`);
  }
}

/**
 * Infer graphics backend based on platform and user agent
 * Uses platform detection to make educated guesses about the underlying graphics API
 * @returns Most likely graphics backend for the current platform
 */
export function guessBackendFromWgpu(): GraphicsBackend {
  try {
    const platform = navigator.platform.toLowerCase();
    const userAgent = navigator.userAgent.toLowerCase();

    // macOS and iOS - Metal is the primary graphics API
    if (platform.includes('mac') ||
        userAgent.includes('macintosh') ||
        userAgent.includes('iphone') ||
        userAgent.includes('ipad')) {
      return 'Metal';
    }

    // Windows - D3D12 is preferred on modern systems
    if (platform.includes('win') || userAgent.includes('windows')) {
      // Windows 10+ likely supports D3D12
      const isModernWindows = userAgent.includes('windows nt 10') ||
                             userAgent.includes('windows nt 11') ||
                             userAgent.includes('windows nt 1'); // NT 11, 12, etc.

      return isModernWindows ? 'D3D12' : 'D3D11';
    }

    // Linux and other Unix-like systems - Vulkan is becoming more common
    if (platform.includes('linux') ||
        platform.includes('x11') ||
        userAgent.includes('linux')) {
      return 'Vulkan'; // May fallback to OpenGL in some cases
    }

    // Android - Vulkan on modern devices
    if (userAgent.includes('android')) {
      return 'Vulkan';
    }

    // ChromeOS - typically Vulkan
    if (userAgent.includes('cros')) {
      return 'Vulkan';
    }

    return 'Unknown';
  } catch (error) {
    console.warn('Error detecting platform for backend inference:', error);
    return 'Unknown';
  }
}

/**
 * Parse ANGLE renderer string to extract backend information
 * ANGLE is a graphics abstraction layer used by browsers
 *
 * @param renderer - GL_RENDERER string from WebGL context
 * @returns Detected graphics backend from ANGLE string
 *
 * @example
 * // "ANGLE (NVIDIA GeForce RTX 3080, or similar) Direct3D11 vs_5_0 ps_5_0, D3D11"
 * guessBackendFromAngle(renderer) // returns 'D3D11'
 *
 * // "ANGLE (Apple, Apple M1 Pro, OpenGL 4.1)"
 * guessBackendFromAngle(renderer) // returns 'OpenGL'
 */
export function guessBackendFromAngle(renderer: string): GraphicsBackend {
  if (!renderer || typeof renderer !== 'string') {
    return 'Unknown';
  }

  const rendererLower = renderer.toLowerCase();

  try {
    // Direct3D 12 detection
    if (rendererLower.includes('direct3d12') ||
        rendererLower.includes('d3d12') ||
        rendererLower.includes('directx 12')) {
      return 'D3D12';
    }

    // Direct3D 11 detection
    if (rendererLower.includes('direct3d11') ||
        rendererLower.includes('d3d11') ||
        rendererLower.includes('directx 11')) {
      return 'D3D11';
    }

    // Vulkan detection
    if (rendererLower.includes('vulkan') ||
        rendererLower.includes('vk-')) {
      return 'Vulkan';
    }

    // Metal detection (typically on Apple devices)
    if (rendererLower.includes('metal') ||
        (rendererLower.includes('apple') && rendererLower.includes('gpu'))) {
      return 'Metal';
    }

    // OpenGL detection (fallback for many systems)
    if (rendererLower.includes('opengl') ||
        rendererLower.includes('gl ') ||
        rendererLower.includes('mesa')) {
      return 'OpenGL';
    }

    // Additional heuristics for common ANGLE patterns

    // NVIDIA with DirectX context
    if (rendererLower.includes('nvidia') &&
        (rendererLower.includes('vs_') || rendererLower.includes('ps_'))) {
      // vs_5_0 ps_5_0 suggests D3D11, vs_6_0+ suggests D3D12
      if (rendererLower.includes('vs_6_') || rendererLower.includes('ps_6_')) {
        return 'D3D12';
      }
      return 'D3D11';
    }

    // AMD with DirectX context
    if ((rendererLower.includes('amd') || rendererLower.includes('radeon')) &&
        (rendererLower.includes('vs_') || rendererLower.includes('ps_'))) {
      return 'D3D11'; // Conservative assumption
    }

    // Intel integrated graphics
    if (rendererLower.includes('intel') && rendererLower.includes('graphics')) {
      if (rendererLower.includes('vs_') || rendererLower.includes('ps_')) {
        return 'D3D11';
      }
      return 'OpenGL';
    }

    // If we see ANGLE but can't determine backend, make platform-based guess
    if (rendererLower.includes('angle')) {
      return guessBackendFromWgpu();
    }

    return 'Unknown';
  } catch (error) {
    console.warn('Error parsing ANGLE renderer string:', error);
    return 'Unknown';
  }
}

/**
 * Get comprehensive backend information by combining multiple detection methods
 * @param angleRenderer - Optional GL_RENDERER string from WebGL
 * @returns Object with detected backend and confidence level
 */
export function detectGraphicsBackend(angleRenderer?: string) {
  const platformBackend = guessBackendFromWgpu();
  const angleBackend = angleRenderer ? guessBackendFromAngle(angleRenderer) : 'Unknown';

  // If both methods agree, high confidence
  if (platformBackend === angleBackend && platformBackend !== 'Unknown') {
    return {
      backend: platformBackend,
      confidence: 'high' as const,
      sources: ['platform', 'angle'] as const
    };
  }

  // If ANGLE detection is more specific, prefer it
  if (angleBackend !== 'Unknown' && angleRenderer) {
    return {
      backend: angleBackend,
      confidence: 'medium' as const,
      sources: ['angle'] as const
    };
  }

  // Fallback to platform detection
  if (platformBackend !== 'Unknown') {
    return {
      backend: platformBackend,
      confidence: 'low' as const,
      sources: ['platform'] as const
    };
  }

  return {
    backend: 'Unknown' as GraphicsBackend,
    confidence: 'none' as const,
    sources: [] as const
  };
}