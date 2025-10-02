/**
 * WebGPU Utilities
 *
 * Comprehensive utilities for WebGPU integration including:
 * - Canvas configuration and management
 * - Graphics backend detection
 * - Performance optimization helpers
 * - Usage examples and best practices
 * - Test utilities for validation
 */

export * from './canvas';
export * from './examples';

// Export tests separately to avoid importing in production
export * as tests from './tests';

// Re-export types for convenience
export type {
  CanvasConfig,
  GraphicsBackend
} from './canvas';