'use client'

import { useEffect } from 'react'

interface WebGLResourcePreloaderProps {
  shaderUrls?: string[]
  textureUrls?: string[]
  onResourcesLoaded?: () => void
}

/**
 * Preloads WebGL resources to improve performance
 * Reduces loading time for GPU benchmark tests
 */
export function WebGLResourcePreloader({
  shaderUrls = [],
  textureUrls = [],
  onResourcesLoaded
}: WebGLResourcePreloaderProps) {
  useEffect(() => {
    const preloadResources = async () => {
      const resources: Promise<void>[] = []

      // Preload shader files
      shaderUrls.forEach(url => {
        resources.push(
          fetch(url)
            .then(response => response.text())
            .then(() => console.log(`✅ Shader preloaded: ${url}`))
            .catch(error => console.warn(`⚠️ Failed to preload shader: ${url}`, error))
        )
      })

      // Preload texture files
      textureUrls.forEach(url => {
        resources.push(
          new Promise((resolve, reject) => {
            const img = new Image()
            img.onload = () => {
              console.log(`✅ Texture preloaded: ${url}`)
              resolve()
            }
            img.onerror = (error) => {
              console.warn(`⚠️ Failed to preload texture: ${url}`, error)
              resolve() // Don't reject to avoid blocking other resources
            }
            img.src = url
          })
        )
      })

      try {
        await Promise.allSettled(resources)
        console.log('🎯 WebGL resources preloaded')
        onResourcesLoaded?.()
      } catch (error) {
        console.warn('⚠️ Some WebGL resources failed to preload', error)
        onResourcesLoaded?.() // Still call callback even if some fail
      }
    }

    // Start preloading after a short delay to not interfere with initial page load
    const timeoutId = setTimeout(preloadResources, 1000)

    return () => clearTimeout(timeoutId)
  }, [shaderUrls, textureUrls, onResourcesLoaded])

  return null // This component doesn't render anything
}

// Default WebGL resources to preload
export const defaultWebGLResources = {
  shaderUrls: [
    '/shaders/volume-raymarch.frag',
    '/shaders/volume-raymarch.wgsl'
  ],
  textureUrls: [
    '/logo-32.avif',
    '/logo-32.webp',
    '/logo-192.avif',
    '/logo-192.webp'
  ]
}

/**
 * Hook to preload WebGL resources when needed
 */
export function useWebGLPreloader(enabled = true) {
  useEffect(() => {
    if (!enabled) return

    const preloadCriticalResources = async () => {
      // Preload logo images (critical for LCP)
      const logoPreloads = [
        '/logo-32.avif',
        '/logo-32.webp'
      ].map(url => {
        return new Promise<void>((resolve) => {
          const link = document.createElement('link')
          link.rel = 'preload'
          link.as = 'image'
          link.href = url
          link.onload = () => resolve()
          link.onerror = () => resolve() // Don't fail if preload fails
          document.head.appendChild(link)
        })
      })

      // Preload critical WebGL resources
      const criticalResources = [
        '/shaders/volume-raymarch.frag',
        '/shaders/volume-raymarch.wgsl'
      ].map(url => {
        return fetch(url)
          .then(response => response.text())
          .then(() => console.log(`✅ Critical resource preloaded: ${url}`))
          .catch(error => console.warn(`⚠️ Failed to preload critical resource: ${url}`, error))
      })

      await Promise.allSettled([...logoPreloads, ...criticalResources])
    }

    // Preload after initial page load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', preloadCriticalResources)
      return () => document.removeEventListener('DOMContentLoaded', preloadCriticalResources)
    } else {
      preloadCriticalResources()
    }
  }, [enabled])
}