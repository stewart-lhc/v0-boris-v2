import Script from 'next/script'
import { FAQSchema, commonFAQs } from './faq-schema'

interface ArticleSchemaProps {
  title: string
  description: string
  author: string
  publishDate: string
  modifiedDate?: string
  image?: string
  url: string
  readingTime?: number
  keywords?: string[]
}

interface OrganizationSchemaProps {
  name: string
  url: string
  logo: string
  description: string
  sameAs?: string[]
  contactPoint?: {
    type: string
    telephone?: string
    email?: string
  }
}

interface BreadcrumbListSchemaProps {
  items: Array<{
    name: string
    url?: string
  }>
}

interface ProductSchemaProps {
  name: string
  description: string
  brand: string
  url: string
  image?: string
  offers: {
    price: string
    priceCurrency: string
    availability: string
  }
  aggregateRating?: {
    ratingValue: number
    reviewCount: number
  }
}

/**
 * Enhanced Article schema for blog posts and content pages
 */
export function ArticleSchema({
  title,
  description,
  author,
  publishDate,
  modifiedDate,
  image,
  url,
  readingTime = 5,
  keywords = []
}: ArticleSchemaProps) {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": title,
    "description": description,
    "author": {
      "@type": "Person",
      "name": author
    },
    "publisher": {
      "@type": "Organization",
      "name": "Volume Shader",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.volumeshader.dev/logo-192.avif",
        "width": 192,
        "height": 192
      }
    },
    "datePublished": publishDate,
    "dateModified": modifiedDate || publishDate,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": url
    },
    "image": image || "https://www.volumeshader.dev/og-image.png",
    "url": url,
    "timeRequired": `PT${readingTime}M`,
    "keywords": keywords.join(', '),
    "articleSection": "Technology",
    "wordCount": Math.floor(readingTime * 200) // Approximate word count
  }

  return (
    <Script
      id="article-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(articleSchema)
      }}
    />
  )
}

/**
 * Enhanced Organization schema with contact information
 */
export function OrganizationSchema({
  name,
  url,
  logo,
  description,
  sameAs = [],
  contactPoint
}: OrganizationSchemaProps) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": name,
    "url": url,
    "logo": {
      "@type": "ImageObject",
      "url": logo,
      "width": 192,
      "height": 192
    },
    "description": description,
    "sameAs": sameAs,
    "contactPoint": contactPoint ? {
      "@type": "ContactPoint",
      "contactType": contactPoint.type,
      "telephone": contactPoint.telephone,
      "email": contactPoint.email
    } : undefined
  }

  return (
    <Script
      id="organization-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(organizationSchema)
      }}
    />
  )
}

/**
 * Enhanced BreadcrumbList schema with better structure
 */
export function BreadcrumbListSchema({ items }: BreadcrumbListSchemaProps) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  }

  return (
    <Script
      id="breadcrumb-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(breadcrumbSchema)
      }}
    />
  />
  )
}

/**
 * Product schema for the GPU benchmark tool
 */
export function ProductSchema({
  name,
  description,
  brand,
  url,
  image,
  offers,
  aggregateRating
}: ProductSchemaProps) {
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": name,
    "description": description,
    "brand": {
      "@type": "Brand",
      "name": brand
    },
    "url": url,
    "image": image || "https://www.volumeshader.dev/og-image.png",
    "offers": {
      "@type": "Offer",
      "price": offers.price,
      "priceCurrency": offers.priceCurrency,
      "availability": offers.availability,
      "seller": {
        "@type": "Organization",
        "name": "Volume Shader"
      }
    },
    "aggregateRating": aggregateRating ? {
      "@type": "AggregateRating",
      "ratingValue": aggregateRating.ratingValue,
      "reviewCount": aggregateRating.reviewCount
    } : undefined,
    "category": "Software Application",
    "applicationCategory": "UtilitiesApplication"
  }

  return (
    <Script
      id="product-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(productSchema)
      }}
    />
  )
}

/**
 * WebSite schema with search functionality
 */
export function WebSiteSchema() {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Volume Shader BM",
    "url": "https://www.volumeshader.dev",
    "description": "Professional GPU benchmark tool using WebGL volume rendering. Test your graphics card performance with real-time 3D fractals and compare results worldwide.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://www.volumeshader.dev/search?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    },
    "inLanguage": ["en", "zh-CN", "ja", "es", "it", "de", "fr", "pt", "pl", "ru", "hi"],
    "publisher": {
      "@type": "Organization",
      "name": "Volume Shader",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.volumeshader.dev/logo-192.avif",
        "width": 192,
        "height": 192
      }
    }
  }

  return (
    <Script
      id="website-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(websiteSchema)
      }}
    />
  )
}

/**
 * SoftwareApplication schema for the GPU benchmark
 */
export function SoftwareApplicationSchema({
  name = "Volume Shader BM",
  description = "WebGL-based GPU benchmark tool",
  url = "https://www.volumeshader.dev",
  operatingSystem = "Web Browser",
  applicationCategory = "UtilitiesApplication",
  softwareVersion = "1.0",
  inLanguage = "en",
  availableLanguage = ["en", "zh-CN", "ja", "es", "it", "de", "fr", "pt", "pl", "ru", "hi"],
  featureList = [
    "Real-time 3D Volume Rendering",
    "GPU Performance Metrics (FPS, Frame Time)",
    "Ray Marching Mandelbulb Fractal",
    "WebGL Hardware Detection",
    "CSV Export for Benchmark Results",
    "Social Media Sharing",
    "Interactive Camera Controls",
    "Preset Performance Profiles",
    "Internationalization (11 languages)"
  ]
}: {
  name?: string
  description?: string
  url?: string
  operatingSystem?: string
  applicationCategory?: string
  softwareVersion?: string
  inLanguage?: string
  availableLanguage?: string[]
  featureList?: string[]
}) {
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": name,
    "description": description,
    "url": url,
    "applicationCategory": applicationCategory,
    "operatingSystem": operatingSystem,
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock"
    },
    "softwareVersion": softwareVersion,
    "inLanguage": inLanguage,
    "availableLanguage": availableLanguage,
    "author": {
      "@type": "Organization",
      "name": "Volume Shader Team"
    },
    "featureList": featureList,
    "browserRequirements": "Requires WebGL-enabled browser",
    "screenshot": "https://www.volumeshader.dev/og-image.png",
    "downloadUrl": url,
    "installUrl": url
  }

  return (
    <Script
      id="software-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(softwareSchema)
      }}
    />
  )
}

/**
 * Person schema for authors and team members
 */
export function PersonSchema({
  name,
  url,
  image,
  jobTitle,
  sameAs = []
}: {
  name: string
  url: string
  image?: string
  jobTitle?: string
  sameAs?: string[]
}) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": name,
    "url": url,
    "image": image,
    "jobTitle": jobTitle,
    "sameAs": sameAs
  }

  return (
    <Script
      id="person-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(personSchema)
      }}
    />
  )
}

/**
 * HowTo schema for tutorial content
 */
export function HowToSchema({
  title,
  description,
  steps,
  totalTime,
  image
}: {
  title: string
  description: string
  steps: Array<{
    name: string
    text: string
    image?: string
  }>
  totalTime: string
  image?: string
}) {
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": title,
    "description": description,
    "totalTime": totalTime,
    "image": image,
    "step": steps.map((step, index) => ({
      "@type": "HowToStep",
      "position": index + 1,
      "name": step.name,
      "text": step.text,
      "image": step.image
    }))
  }

  return (
    <Script
      id="howto-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(howToSchema)
      }}
    />
  )
}

/**
 * Review schema for user reviews and ratings
 */
export function ReviewSchema({
  itemReviewed,
  reviewRating,
  author,
  reviewBody,
  datePublished
}: {
  itemReviewed: {
    name: string
    type: string
  }
  reviewRating: {
    ratingValue: number
    bestRating: number
  }
  author: string
  reviewBody: string
  datePublished: string
}) {
  const reviewSchema = {
    "@context": "https://schema.org",
    "@type": "Review",
    "itemReviewed": {
      "@type": itemReviewed.type,
      "name": itemReviewed.name
    },
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": reviewRating.ratingValue,
      "bestRating": reviewRating.bestRating
    },
    "author": {
      "@type": "Person",
      "name": author
    },
    "reviewBody": reviewBody,
    "datePublished": datePublished
  }

  return (
    <Script
      id="review-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(reviewSchema)
      }}
    />
  />
  )
}

/**
 * Aggregate all schemas for easy implementation
 */
export function EnhancedSchemaMarkup({
  pageType = 'website',
  locale = 'en',
  faqs = [],
  breadcrumbs = [],
  article,
  product,
  organization
}: {
  pageType?: 'website' | 'article' | 'product' | 'howto'
  locale?: string
  faqs?: Array<{ question: string; answer: string }>
  breadcrumbs?: Array<{ name: string; url?: string }>
  article?: ArticleSchemaProps
  product?: ProductSchemaProps
  organization?: OrganizationSchemaProps
}) {
  return (
    <>
      {/* Base schemas */}
      <WebSiteSchema />
      <SoftwareApplicationSchema inLanguage={locale} />

      {/* Conditional schemas based on page type */}
      {pageType === 'article' && article && (
        <ArticleSchema {...article} />
      )}

      {pageType === 'product' && product && (
        <ProductSchema {...product} />
      )}

      {organization && (
        <OrganizationSchema {...organization} />
      )}

      {/* Always include FAQ schema if FAQs provided */}
      {faqs.length > 0 && (
        <FAQSchema faqs={faqs} />
      )}

      {/* Always include breadcrumb schema if breadcrumbs provided */}
      {breadcrumbs.length > 0 && (
        <BreadcrumbListSchema items={breadcrumbs} />
      )}
    </>
  )
}

export {
  FAQSchema,
  commonFAQs
}