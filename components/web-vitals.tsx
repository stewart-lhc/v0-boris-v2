"use client"

import { useReportWebVitals } from 'next/web-vitals'
import { track } from '@vercel/analytics/react'

export function WebVitals() {
  useReportWebVitals((metric) => {
    // Send to Vercel Analytics
    track('web-vitals', {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
      id: metric.id,
    })

    // Log critical metrics (INP, LCP, CLS) for debugging
    if (['INP', 'LCP', 'CLS', 'FCP', 'TTFB'].includes(metric.name)) {
      console.log('[Web Vitals]', metric.name, {
        value: metric.value,
        rating: metric.rating,
      })

      // Log detailed info for INP issues in development
      if (metric.name === 'INP' && process.env.NODE_ENV === 'development') {
        console.warn('[INP Warning]', {
          value: metric.value,
          rating: metric.rating,
          // Basic attribution from Next.js metric
          id: metric.id,
        })
      }
    }

    // Send critical metrics to analytics for monitoring
    if (['INP', 'LCP', 'CLS'].includes(metric.name)) {
      track(`${metric.name.toLowerCase()}-metric`, {
        value: metric.value,
        rating: metric.rating,
        id: metric.id,
      })
    }
  })

  return null
}
