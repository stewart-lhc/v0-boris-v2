/**
 * WebGPU Type Definitions
 *
 * Basic WebGPU type definitions for environments where they're not available.
 * These should be supplemented by @webgpu/types package for full coverage.
 */

// Add WebGPU types to global scope if not available
declare global {
  interface Navigator {
    gpu?: GPU;
  }

  interface GPU {
    requestAdapter(options?: GPURequestAdapterOptions): Promise<GPUAdapter | null>;
    getPreferredCanvasFormat(): GPUTextureFormat;
  }

  interface GPUAdapter {
    requestDevice(descriptor?: GPUDeviceDescriptor): Promise<GPUDevice>;
    requestAdapterInfo(): Promise<GPUAdapterInfo>;
    features: GPUFeatureSet;
    limits: GPUSupportedLimits;
  }

  interface GPUDevice extends EventTarget {
    createShaderModule(descriptor: GPUShaderModuleDescriptor): GPUShaderModule;
    createRenderPipeline(descriptor: GPURenderPipelineDescriptor): GPURenderPipeline;
    createBuffer(descriptor: GPUBufferDescriptor): GPUBuffer;
    queue: GPUQueue;
  }

  interface GPUCanvasContext {
    configure(configuration: GPUCanvasConfiguration): void;
    getCurrentTexture(): GPUTexture;
  }

  interface GPUCanvasConfiguration {
    device: GPUDevice;
    format: GPUTextureFormat;
    alphaMode?: GPUCanvasAlphaMode;
    colorSpace?: PredefinedColorSpace;
    usage?: GPUTextureUsageFlags;
  }

  interface GPURequestAdapterOptions {
    powerPreference?: GPUPowerPreference;
    forceFallbackAdapter?: boolean;
  }

  interface GPUDeviceDescriptor {
    requiredFeatures?: GPUFeatureName[];
    requiredLimits?: Record<string, GPUSize64>;
    defaultQueue?: GPUQueueDescriptor;
  }

  interface GPUAdapterInfo {
    vendor: string;
    architecture: string;
    device: string;
    description: string;
  }

  interface GPUFeatureSet extends Set<GPUFeatureName> {}

  interface GPUSupportedLimits {
    maxTextureDimension2D: number;
    maxBindGroups: number;
    [key: string]: number;
  }

  interface HTMLCanvasElement {
    getContext(contextId: 'webgpu'): GPUCanvasContext | null;
  }

  // Basic type aliases
  type GPUTextureFormat = string;
  type GPUCanvasAlphaMode = 'opaque' | 'premultiplied';
  type GPUPowerPreference = 'low-power' | 'high-performance';
  type GPUFeatureName = string;
  type GPUSize64 = number;
  type GPUTextureUsageFlags = number;

  // Constants
  const GPUTextureUsage: {
    RENDER_ATTACHMENT: number;
    TEXTURE_BINDING: number;
    STORAGE_BINDING: number;
    COPY_SRC: number;
    COPY_DST: number;
  };

  // Stub interfaces for completeness
  interface GPUShaderModule {}
  interface GPURenderPipeline {}
  interface GPUBuffer {}
  interface GPUQueue {}
  interface GPUTexture {}
  interface GPUShaderModuleDescriptor {}
  interface GPURenderPipelineDescriptor {}
  interface GPUBufferDescriptor {}
  interface GPUQueueDescriptor {}
}

export {};