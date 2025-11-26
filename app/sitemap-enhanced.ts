import { MetadataRoute } from 'next'
import { locales } from '@/i18n'

interface SitemapEntry {
  path: string
  priority: number
  changeFreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  lastModified: string
  images?: Array<{
    url: string
    title?: string
    caption?: string
  }>
  alternates?: {
    languages: Record<string, string>
  }
}

/**
 * Enhanced sitemap generator with comprehensive SEO features
 * Includes image sitemaps, hreflang, and intelligent priority calculation
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.volumeshader.dev'

  // Content update timestamps - update these when content changes
  const CONTENT_UPDATES = {
    '': '2025-11-25T00:00:00Z',                    // Homepage - updated content
    '/gpu-test': '2025-11-20T00:00:00Z',          // GPU test - new features
    '/how-to-use': '2025-10-10T00:00:00Z',        // Tutorial - stable
    '/devices': '2025-11-18T00:00:00Z',           // Device data - daily updates
    '/privacy': '2025-09-01T00:00:00Z',           // Privacy - legal content
    '/glossary': '2025-11-15T00:00:00Z',          // Glossary - updated terms
    '/blog': '2025-11-25T00:00:00Z',               // Blog - new posts
    '/leaderboard': '2025-11-25T00:00:00Z',        // Leaderboard - live data
  }

  // Define comprehensive page structure with SEO priorities
  const pages: SitemapEntry[] = [
    {
      path: '',
      priority: 1.0,
      changeFreq: 'weekly',
      lastModified: CONTENT_UPDATES[''],
      images: [
        {
          url: '/og-image.png',
          title: 'Volume Shader GPU Benchmark',
          caption: 'Professional WebGL GPU benchmark tool'
        },
        {
          url: '/hero-screenshot.png',
          title: 'GPU Benchmark Interface',
          caption: 'Real-time 3D volume rendering benchmark'
        }
      ]
    },
    {
      path: '/gpu-test',
      priority: 0.9,
      changeFreq: 'monthly',
      lastModified: CONTENT_UPDATES['/gpu-test'],
      images: [
        {
          url: '/gpu-test-screenshot.png',
          title: 'GPU Test Interface',
          caption: 'WebGL volume rendering benchmark test'
        }
      ]
    },
    {
      path: '/how-to-use',
      priority: 0.8,
      changeFreq: 'monthly',
      lastModified: CONTENT_UPDATES['/how-to-use'],
      images: [
        {
          url: '/tutorial-screenshot.png',
          title: 'How to Use Tutorial',
          caption: 'Step-by-step GPU benchmark guide'
        }
      ]
    },
    {
      path: '/devices',
      priority: 0.8,
      changeFreq: 'daily',
      lastModified: CONTENT_UPDATES['/devices'],
      images: [
        {
          url: '/devices-screenshot.png',
          title: 'Device Performance Comparison',
          caption: 'Compare GPU performance across devices'
        }
      ]
    },
    {
      path: '/glossary',
      priority: 0.7,
      changeFreq: 'monthly',
      lastModified: CONTENT_UPDATES['/glossary']
    },
    {
      path: '/privacy',
      priority: 0.5,
      changeFreq: 'yearly',
      lastModified: CONTENT_UPDATES['/privacy']
    },
    {
      path: '/blog',
      priority: 0.7,
      changeFreq: 'weekly',
      lastModified: CONTENT_UPDATES['/blog']
    },
    {
      path: '/leaderboard',
      priority: 0.8,
      changeFreq: 'hourly',
      lastModified: CONTENT_UPDATES['/leaderboard']
    }
  ]

  // Dynamic leaderboard pages with high update frequency
  const presets = ['ultralow', 'low', 'balanced', 'high', 'veryhigh']
  const deviceTypes = ['phone', 'pc']

  presets.forEach(preset => {
    deviceTypes.forEach(deviceType => {
      pages.push({
        path: `/leaderboard/${preset}/${deviceType}`,
        priority: 0.6,
        changeFreq: 'hourly',
        lastModified: CONTENT_UPDATES['/leaderboard']
      })
    })
  })

  // Blog post URLs (add actual blog posts when available)
  const blogPosts = [
    'webgl-performance-optimization',
    'gpu-benchmark-methodology',
    'volume-rendering-explained',
    'webgpu-vs-webgl-comparison',
    'mobile-gpu-performance-2024'
  ]

  blogPosts.forEach(slug => {
    pages.push({
      path: `/blog/${slug}`,
      priority: 0.6,
      changeFreq: 'monthly',
      lastModified: CONTENT_UPDATES['/blog']
    })
  })

  // Generate comprehensive sitemap entries
  const sitemapEntries: MetadataRoute.Sitemap = []

  locales.forEach(locale => {
    pages.forEach(page => {
      // Build language alternates for hreflang
      const languageAlternates: Record<string, string> = {
        'x-default': `${baseUrl}/en${page.path}`, // Default to English
      }

      locales.forEach(loc => {
        languageAlternates[loc] = `${baseUrl}/${loc}${page.path}`
      })

      // Build the sitemap entry
      const entry: any = {
        url: `${baseUrl}/${locale}${page.path}`,
        lastModified: page.lastModified,
        changeFrequency: page.changeFreq,
        priority: page.priority,
        alternates: {
          languages: languageAlternates,
        },
      }

      // Add images if available (Next.js doesn't support image sitemaps directly)
      // This would need to be implemented with a custom sitemap.xml generator
      if (page.images) {
        // Store image data for potential custom implementation
        entry._images = page.images.map(img => ({
          loc: `${baseUrl}${img.url}`,
          title: img.title,
          caption: img.caption,
          geo_location: 'Global',
          license: `${baseUrl}/privacy`
        }))
      }

      sitemapEntries.push(entry)
    })
  })

  return sitemapEntries
}

/**
 * Generate image sitemap for better image SEO
 * Note: This would typically be a separate endpoint or file
 */
export function generateImageSitemap() {
  const baseUrl = 'https://www.volumeshader.dev'

  const images = [
    {
      loc: '/og-image.png',
      title: 'Volume Shader GPU Benchmark',
      caption: 'Professional WebGL GPU benchmark tool',
      geo_location: 'Global',
      license: `${baseUrl}/privacy`
    },
    {
      loc: '/hero-screenshot.png',
      title: 'GPU Benchmark Interface',
      caption: 'Real-time 3D volume rendering benchmark',
      geo_location: 'Global',
      license: `${baseUrl}/privacy`
    },
    {
      loc: '/logo-192.avif',
      title: 'Volume Shader Logo',
      caption: 'Volume Shader brand logo',
      geo_location: 'Global',
      license: `${baseUrl}/privacy`
    },
    {
      loc: '/logo-192.webp',
      title: 'Volume Shader Logo WebP',
      caption: 'Volume Shader brand logo in WebP format',
      geo_location: 'Global',
      license: `${baseUrl}/privacy`
    },
    {
      loc: '/android-chrome-512x512.png',
      title: 'Volume Shader App Icon',
      caption: 'Volume Shader application icon',
      geo_location: 'Global',
      license: `${baseUrl}/privacy`
    }
  ]

  return images.map(img => ({
    ...img,
    loc: `${baseUrl}${img.loc}`
  }))
}

/**
 * Generate news sitemap for blog content
 * Note: This would typically be a separate endpoint for Google News
 */
export function generateNewsSitemap() {
  const baseUrl = 'https://www.volumeshader.dev'

  const newsArticles = [
    {
      loc: `${baseUrl}/blog/webgl-performance-optimization`,
      lastmod: '2025-11-25T00:00:00Z',
      news: {
        publication: {
          name: 'Volume Shader Blog',
          language: 'en'
        },
        publication_date: '2025-11-25T00:00:00Z',
        title: 'WebGL Performance Optimization Techniques',
        keywords: ['WebGL', 'Performance', 'GPU', 'Optimization']
      }
    },
    {
      loc: `${baseUrl}/blog/gpu-benchmark-methodology`,
      lastmod: '2025-11-20T00:00:00Z',
      news: {
        publication: {
          name: 'Volume Shader Blog',
          language: 'en'
        },
        publication_date: '2025-11-20T00:00:00Z',
        title: 'GPU Benchmark Methodology Explained',
        keywords: ['GPU', 'Benchmark', 'Methodology', 'Testing']
      }
    }
  ]

  return newsArticles
}

/**
 * Generate video sitemap for video content
 */
export function generateVideoSitemap() {
  const baseUrl = 'https://www.volumeshader.dev'

  const videos = [
    {
      loc: `${baseUrl}/how-to-use`,
      lastmod: '2025-10-10T00:00:00Z',
      video: {
        title: 'How to Use Volume Shader GPU Benchmark',
        description: 'Step-by-step tutorial on using the GPU benchmark tool',
        thumbnail_loc: `${baseUrl}/tutorial-thumbnail.jpg`,
        duration: 180, // seconds
        publication_date: '2025-10-10T00:00:00Z',
        family_friendly: 'yes',
        requires_subscription: 'no'
      }
    }
  ]

  return videos
}

/**
 * Sitemap index for multiple sitemap files
 */
export function generateSitemapIndex() {
  const baseUrl = 'https://www.volumeshader.dev'

  return [
    {
      loc: `${baseUrl}/sitemap.xml`,
      lastmod: new Date().toISOString()
    },
    {
      loc: `${baseUrl}/sitemap-images.xml`,
      lastmod: new Date().toISOString()
    },
    {
      loc: `${baseUrl}/sitemap-videos.xml`,
      lastmod: new Date().toISOString()
    },
    {
      loc: `${baseUrl}/sitemap-news.xml`,
      lastmod: new Date().toISOString()
    }
  ]
}

// Export types for use in other files
export type {
  SitemapEntry,
  ArticleSchemaProps,
  OrganizationSchemaProps,
  BreadcrumbListSchemaProps,
  ProductSchemaProps
} from './schema-markup-enhanced'