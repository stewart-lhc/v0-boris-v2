'use client'

import { ImageProps } from 'next/image'

/**
 * Custom image loader to optimize Edge Requests and reduce bandwidth
 */
export default function customImageLoader({ src, width, quality }: ImageProps) {
  // Remove default quality to use smaller values for mobile
  const optimizedQuality = width <= 640 ? 60 : width <= 1200 ? 75 : (quality || 85)

  // For external images, we could add CDN parameters
  if (src.startsWith('http')) {
    // Example: Cloudinary or imgix optimization parameters
    return `${src}?w=${width}&q=${optimizedQuality}&auto=format,compress`
  }

  // For internal images, use Next.js built-in optimization
  return `${src}?w=${width}&q=${optimizedQuality}`
}

/**
 * Preload critical images to reduce Edge Requests
 */
export function preloadCriticalImages() {
  if (typeof window !== 'undefined') {
    // Preload logo in different sizes
    const logoSizes = [32, 64, 128, 192]
    logoSizes.forEach(size => {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.hrefref = `/logo-${size}.webp`
      document.head.appendChild(link)
    })
  }
}

/**
 * Progressive image loading with intersection observer
 */
export function useProgressiveImage(src: string, placeholder?: string) {
  const [imageSrc, setImageSrc] = React.useState(placeholder || '')
  const [imageLoaded, setImageLoaded] = React.useState(false)

  React.useEffect(() => {
    if (!src) return

    // Start loading the image
    const img = new Image()
    img.src = src

    img.onload = () => {
      setImageSrc(src)
      setImageLoaded(true)
    }

    // Use intersection observer for lazy loading
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              img.src = src
              observer.disconnect()
            }
          })
        },
        { rootMargin: '50px 0px' }
      )

      // Start observing
      // observer.observe(element) // Need to pass element reference
    } else {
      // Fallback for older browsers
      img.src = src
    }
  }, [src])

  return { imageSrc, imageLoaded }
}

// Import React for hooks
import React from 'react'