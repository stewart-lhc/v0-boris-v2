/**
 * Type definitions index for the Volume Shader project
 *
 * This module re-exports all type definitions used throughout the application,
 * providing a centralized import location for TypeScript types.
 */

// Graphics API types
export type {
  ApiType,
  WgpuSnapshot,
  GlSnapshot,
  AdapterSnapshot,
  GraphicsError,
  GraphicsInitResult,
  GraphicsCapabilities,
} from './graphics';

// Re-export the graphics module for namespace imports
export * as Graphics from './graphics';