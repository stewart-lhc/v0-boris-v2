/**
 * useGraphicsApi Hook - Core WebGPU/WebGL2 API Management
 *
 * This hook manages the graphics API selection, initialization, and automatic fallback
 * between WebGPU and WebGL2 based on browser support and user preference.
 *
 * Features:
 * - URL parameter priority: ?api=webgl2|webgpu
 * - Automatic WebGPU detection with WebGL2 fallback
 * - Environment information collection
 * - Error handling with user-friendly messages
 * - Type-safe return interface
 */

import { useEffect, useState, useCallback } from 'react';
import type {
  ApiType,
  AdapterSnapshot,
  WgpuSnapshot,
  GlSnapshot,
  GraphicsError
} from '../lib/types/graphics';

// WebGPU type declarations for missing types
declare global {
  interface GPUAdapter {}
}
import {
  detectBrowserOsSync,
  guessBackendFromAngle,
  guessBackendFromWgpu,
  extractGpuName
} from '../lib/utils/ua';

/**
 * Hook return interface
 */
export interface UseGraphicsApiResult {
  /** Current graphics API being used */
  api: ApiType;

  /** Function to manually switch API */
  setApi: (api: ApiType) => void;

  /** Environment snapshot with adapter information */
  env: AdapterSnapshot | null;

  /** Error message if initialization failed */
  error: string | null;

  /** Whether the hook is currently initializing */
  isLoading: boolean;
}

/**
 * Core graphics API management hook
 *
 * @returns {UseGraphicsApiResult} API state, controls, and environment information
 */
export function useGraphicsApi(): UseGraphicsApiResult {
  // Initialize API preference - ALWAYS start with webgl2 to avoid hydration mismatch
  // Will be updated in useEffect based on browser capability
  const [api, setApiState] = useState<ApiType>('webgl2');

  const [env, setEnv] = useState<AdapterSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Detect API preference from URL or browser capability after mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const urlParams = new URLSearchParams(window.location.search);
    const apiParam = urlParams.get('api');

    // URL parameter has highest priority
    if (apiParam === 'webgl2' || apiParam === 'webgpu') {
      setApiState(apiParam as ApiType);
    } else {
      // Auto-detect: prefer WebGPU if supported
      const hasWebGPU = (navigator as any).gpu;
      if (hasWebGPU) {
        setApiState('webgpu');
      }
    }
  }, []);

  /**
   * Initialize WebGPU adapter and device
   */
  const initializeWebGPU = useCallback(async (): Promise<AdapterSnapshot> => {
    const gpu = (navigator as any).gpu;
    if (!gpu) {
      throw new Error('WebGPU not supported in this browser');
    }

    // Request adapter
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      throw new Error('No WebGPU adapter available');
    }

    // Get adapter info if available (privacy-dependent)
    const extendedAdapter = adapter as GPUAdapter & {
      requestAdapterInfo?: () => Promise<{
        vendor?: string;
        architecture?: string;
        device?: string;
        description?: string;
      }>;
      info?: {
        vendor?: string;
        architecture?: string;
        device?: string;
        description?: string;
      };
    };

    let adapterInfo = extendedAdapter.info;
    if (!adapterInfo && typeof extendedAdapter.requestAdapterInfo === 'function') {
      try {
        adapterInfo = await extendedAdapter.requestAdapterInfo();
      } catch (error) {
        console.warn('WebGPU adapter.requestAdapterInfo failed:', error);
      }
    }

    // Request device
    const device = await adapter.requestDevice({});
    if (!device) {
      throw new Error('Failed to create WebGPU device');
    }

    // Collect features - device.features is a Set<string>
    const features = Array.from(device.features) as string[];

    // Collect limits - GPUSupportedLimits requires manual property extraction
    const limits: Record<string, number> = {};
    if (device.limits) {
      const limitsObj = device.limits as any;

      // Extract all numeric limit properties
      // Reference: https://www.w3.org/TR/webgpu/#gpusupportedlimits
      const limitKeys = [
        'maxTextureDimension1D',
        'maxTextureDimension2D',
        'maxTextureDimension3D',
        'maxTextureArrayLayers',
        'maxBindGroups',
        'maxBindGroupsPlusVertexBuffers',
        'maxBindingsPerBindGroup',
        'maxDynamicUniformBuffersPerPipelineLayout',
        'maxDynamicStorageBuffersPerPipelineLayout',
        'maxSampledTexturesPerShaderStage',
        'maxSamplersPerShaderStage',
        'maxStorageBuffersPerShaderStage',
        'maxStorageTexturesPerShaderStage',
        'maxUniformBuffersPerShaderStage',
        'maxUniformBufferBindingSize',
        'maxStorageBufferBindingSize',
        'minUniformBufferOffsetAlignment',
        'minStorageBufferOffsetAlignment',
        'maxVertexBuffers',
        'maxBufferSize',
        'maxVertexAttributes',
        'maxVertexBufferArrayStride',
        'maxInterStageShaderComponents',
        'maxInterStageShaderVariables',
        'maxColorAttachments',
        'maxColorAttachmentBytesPerSample',
        'maxComputeWorkgroupStorageSize',
        'maxComputeInvocationsPerWorkgroup',
        'maxComputeWorkgroupSizeX',
        'maxComputeWorkgroupSizeY',
        'maxComputeWorkgroupSizeZ',
        'maxComputeWorkgroupsPerDimension'
      ];

      for (const key of limitKeys) {
        const value = limitsObj[key];
        if (value !== undefined && value !== null) {
          limits[key] = Number(value);
        }
      }
    }

    // Get browser and OS information
    const { browser, os } = detectBrowserOsSync();

    const getWebglFallbackInfo = (): { adapterName?: string; backend?: string } => {
      try {
        const canvas = document.createElement('canvas');
        const gl =
          (canvas.getContext('webgl2') ||
            canvas.getContext('webgl')) as
            | WebGL2RenderingContext
            | WebGLRenderingContext
            | null;

        if (!gl) return {};

        const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
        const unmaskedRenderer = debugExt
          ? gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)
          : undefined;
        const renderer = unmaskedRenderer ?? gl.getParameter(gl.RENDERER);

        const adapterNameCandidate =
          extractGpuName(unmaskedRenderer || renderer) ||
          unmaskedRenderer ||
          (typeof renderer === 'string' ? renderer : undefined);

        return {
          adapterName: adapterNameCandidate,
          backend: guessBackendFromAngle(String(unmaskedRenderer || renderer || '')),
        };
      } catch (error) {
        console.warn('WebGL fallback for adapter info failed:', error);
        return {};
      }
    };

    const adapterDescription =
      adapterInfo?.description ||
      adapterInfo?.device ||
      adapterInfo?.vendor;

    let adapterName =
      (adapterDescription && extractGpuName(adapterDescription)) ||
      adapterDescription ||
      undefined;

    let backend = guessBackendFromWgpu();

    const isGenericGpuName = (name?: string): boolean => {
      if (!name) return true;
      const normalized = name.trim().toLowerCase();
      if (!normalized) return true;

      const stripped = normalized.replace(/\s+(corporation|inc\.?|corp\.?|company)$/g, '').trim();
      const vendorOnlyMatches = ['unknown', 'unknown gpu', 'intel', 'intel(r)', 'amd', 'nvidia', 'apple', 'arm'];

      if (vendorOnlyMatches.includes(stripped)) {
        return true;
      }

      // Extremely short labels are not useful
      if (stripped.length <= 4) {
        return true;
      }

      return false;
    };

    const fallback = getWebglFallbackInfo();

    if (fallback.adapterName) {
      const fallbackIsSpecific = !isGenericGpuName(fallback.adapterName);
      const currentIsGeneric = isGenericGpuName(adapterName);
      const fallbackIsLonger = Boolean(
        adapterName &&
        fallback.adapterName.length > adapterName.length
      );

      if ((fallbackIsSpecific && currentIsGeneric) || (fallbackIsSpecific && fallbackIsLonger)) {
        adapterName = fallback.adapterName;
      }
    }

    if (fallback.backend && (!backend || fallback.backend.length > backend.length)) {
      backend = fallback.backend;
    }

    if (!adapterName) {
      adapterName = fallback.adapterName || 'Unknown GPU';
    }

    // Create WebGPU snapshot
    const wgpuSnapshot: WgpuSnapshot = {
      features,
      limits,
      adapterInfo: adapterInfo ? {
        vendor: adapterInfo.vendor,
        architecture: adapterInfo.architecture,
        device: adapterInfo.device,
        description: adapterInfo.description
      } : undefined
    };

    // Build adapter snapshot
    const snapshot: AdapterSnapshot = {
      api: 'webgpu',
      adapterName,
      backend,
      browser,
      os,
      wgpu: wgpuSnapshot
    };

    return snapshot;
  }, []);

  /**
   * Initialize WebGL2 context
   */
  const initializeWebGL2 = useCallback((): AdapterSnapshot => {
    // Create temporary canvas for context
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false
    });

    if (!gl) {
      throw new Error('WebGL2 not supported in this browser');
    }

    // Get debug renderer info extension
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');

    // Collect renderer information
    const unmaskedVendor = debugExt ?
      gl.getParameter(debugExt.UNMASKED_VENDOR_WEBGL) : undefined;
    const unmaskedRenderer = debugExt ?
      gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) : undefined;
    const vendor = gl.getParameter(gl.VENDOR);
    const renderer = gl.getParameter(gl.RENDERER);

    // Collect supported extensions
    const extensions = gl.getSupportedExtensions() ?? [];

    // Get browser and OS information
    const { browser, os } = detectBrowserOsSync();

    // Create WebGL2 snapshot
    const glSnapshot: GlSnapshot = {
      extensions,
      unmaskedVendor,
      unmaskedRenderer,
      vendor,
      renderer
    };

    // Build adapter snapshot
    const snapshot: AdapterSnapshot = {
      api: 'webgl2',
      adapterName: extractGpuName(unmaskedRenderer || renderer) ||
                   unmaskedRenderer || renderer || undefined,
      backend: guessBackendFromAngle(unmaskedRenderer || renderer || ''),
      browser,
      os,
      gl: glSnapshot
    };

    return snapshot;
  }, []);

  /**
   * Initialize graphics API based on current selection
   */
  const initialize = useCallback(async () => {
    if (typeof window === 'undefined') return;

    setIsLoading(true);
    setError(null);

    try {
      let snapshot: AdapterSnapshot;

      if (api === 'webgpu') {
        snapshot = await initializeWebGPU();
      } else {
        snapshot = initializeWebGL2();
      }

      setEnv(snapshot);
    } catch (err: any) {
      console.warn(`${api.toUpperCase()} initialization failed:`, err);

      // Auto-fallback from WebGPU to WebGL2
      if (api === 'webgpu') {
        setError('WebGPU 初始化失败，已回退至 WebGL2（可在右上角切换）');
        setApiState('webgl2');
        return; // Let the effect re-run with WebGL2
      } else {
        setError(err?.message ?? 'Graphics API 初始化失败');
      }
    } finally {
      setIsLoading(false);
    }
  }, [api, initializeWebGPU, initializeWebGL2]);

  /**
   * Public API setter with URL sync
   */
  const setApi = useCallback((newApi: ApiType) => {
    setApiState(newApi);

    // Update URL parameter
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('api', newApi);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  // Initialize when API changes
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      await initialize();
      if (cancelled) return;
    };

    init();

    return () => {
      cancelled = true;
    };
  }, [initialize]);

  return {
    api,
    setApi,
    env,
    error,
    isLoading
  } as const;
}
