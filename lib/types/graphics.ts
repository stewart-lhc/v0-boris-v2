/**
 * Graphics API Types for Volume Shader GPU Test
 *
 * This module defines TypeScript types for WebGL2 and WebGPU environments,
 * following strict TypeScript configuration and handling privacy policy limitations.
 * All fields are optional to gracefully handle restricted environments.
 */

/**
 * Supported graphics API types
 */
export type ApiType = 'webgl2' | 'webgpu';

/**
 * WebGPU adapter snapshot containing features, limits, and adapter information
 *
 * @interface WgpuSnapshot
 * @description Captures WebGPU environment capabilities and adapter details.
 * All fields are optional to handle privacy restrictions and varying browser implementations.
 */
export interface WgpuSnapshot {
  /**
   * Array of supported WebGPU features (e.g., 'timestamp-query', 'shader-f16')
   * @example ['timestamp-query', 'shader-f16', 'texture-compression-bc']
   */
  features?: string[];

  /**
   * WebGPU device limits as key-value pairs
   * @example { maxStorageBufferBindingSize: 2147483647, maxTextureSize: 8192 }
   */
  limits?: Record<string, number>;

  /**
   * WebGPU adapter information (may be limited by browser privacy policies)
   */
  adapterInfo?: {
    /**
     * GPU vendor name (e.g., 'apple', 'nvidia', 'amd')
     * May be undefined due to privacy restrictions
     */
    vendor?: string;

    /**
     * GPU architecture information
     * May be undefined due to privacy restrictions
     */
    architecture?: string;

    /**
     * Device identifier or model name
     * May be undefined due to privacy restrictions
     */
    device?: string;

    /**
     * Human-readable adapter description, commonly used as adapter name
     * @example 'Apple M2 Max', 'NVIDIA GeForce RTX 4090'
     */
    description?: string;
  };
}

/**
 * WebGL2 context snapshot containing extensions and vendor information
 *
 * @interface GlSnapshot
 * @description Captures WebGL2 environment capabilities and renderer details.
 * Includes both masked and unmasked vendor/renderer strings when available.
 */
export interface GlSnapshot {
  /**
   * Array of supported WebGL2 extensions
   * @example ['EXT_color_buffer_float', 'EXT_float_blend', 'WEBGL_debug_renderer_info']
   */
  extensions?: string[];

  /**
   * Unmasked vendor string from WEBGL_debug_renderer_info extension
   * Requires WEBGL_debug_renderer_info extension to be available
   * @example 'NVIDIA Corporation'
   */
  unmaskedVendor?: string;

  /**
   * Unmasked renderer string from WEBGL_debug_renderer_info extension
   * Requires WEBGL_debug_renderer_info extension to be available
   * @example 'ANGLE (NVIDIA GeForce RTX 4090 Direct3D11 vs_5_0 ps_5_0)'
   */
  unmaskedRenderer?: string;

  /**
   * Masked vendor string from gl.VENDOR (privacy-safe fallback)
   * @example 'Google Inc. (NVIDIA)'
   */
  vendor?: string;

  /**
   * Masked renderer string from gl.RENDERER (privacy-safe fallback)
   * @example 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4090 (0x00002684) Direct3D11 vs_5_0 ps_5_0, D3D11)'
   */
  renderer?: string;
}

/**
 * Unified adapter snapshot containing environment information for both WebGL2 and WebGPU
 *
 * @interface AdapterSnapshot
 * @description Provides a unified interface for capturing graphics environment details
 * across different API types. Includes browser, OS, and API-specific information.
 */
export interface AdapterSnapshot {
  /**
   * Graphics API type being used
   */
  api: ApiType;

  /**
   * Human-readable adapter/GPU name for display purposes
   * Derived from WebGPU adapter.info.description or WebGL renderer strings
   * @example 'Apple M2 Max', 'NVIDIA GeForce RTX 4090'
   */
  adapterName?: string;

  /**
   * Graphics backend/driver being used
   * Parsed from ANGLE strings or inferred from WebGPU platform
   * @example 'Metal', 'D3D12', 'ANGLE-D3D11', 'Vulkan'
   */
  backend?: string;

  /**
   * Browser name and version string
   * Parsed from User-Agent Client Hints or User-Agent string
   * @example 'Chrome 128', 'Safari 17.1', 'Firefox 119'
   */
  browser?: string;

  /**
   * Operating system and version information
   * Derived from platform detection utilities
   * @example 'macOS 14.5', 'Windows 11', 'Ubuntu 22.04'
   */
  os?: string;

  /**
   * WebGPU-specific snapshot data
   * Only present when api === 'webgpu'
   */
  wgpu?: WgpuSnapshot;

  /**
   * WebGL2-specific snapshot data
   * Only present when api === 'webgl2'
   */
  gl?: GlSnapshot;
}

/**
 * Graphics initialization error types
 */
export type GraphicsError =
  | 'webgpu-not-supported'
  | 'webgpu-adapter-failed'
  | 'webgpu-device-failed'
  | 'webgl2-not-supported'
  | 'webgl2-context-failed'
  | 'unknown-error';

/**
 * Graphics initialization result
 *
 * @interface GraphicsInitResult
 * @description Result type for graphics API initialization attempts
 */
export interface GraphicsInitResult {
  /** Whether initialization was successful */
  success: boolean;

  /** Graphics API that was successfully initialized */
  api?: ApiType;

  /** Environment snapshot if initialization succeeded */
  snapshot?: AdapterSnapshot;

  /** Error type if initialization failed */
  error?: GraphicsError;

  /** Human-readable error message */
  message?: string;
}

/**
 * Graphics capabilities feature flags
 *
 * @interface GraphicsCapabilities
 * @description Feature detection results for advanced graphics capabilities
 */
export interface GraphicsCapabilities {
  /** Whether timestamp queries are supported */
  timestampQuery?: boolean;

  /** Whether 16-bit float shaders are supported */
  shaderF16?: boolean;

  /** Whether texture compression formats are available */
  textureCompression?: {
    bc?: boolean;
    etc2?: boolean;
    astc?: boolean;
  };

  /** Whether compute shaders are supported */
  computeShaders?: boolean;

  /** Maximum texture size supported */
  maxTextureSize?: number;

  /** Maximum number of simultaneous render targets */
  maxColorAttachments?: number;
}

// All types are already exported above with their definitions