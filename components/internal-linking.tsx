import { Link } from '@/navigation'
import { ArrowRight, ExternalLink, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RelatedContent {
  title: string
  description: string
  href: string
  type: 'tutorial' | 'benchmark' | 'guide' | 'reference' | 'comparison'
  priority?: 'high' | 'medium' | 'low'
}

interface InternalLinkingProps {
  currentPath: string
  relatedContent?: RelatedContent[]
  breadcrumbItems?: Array<{
    label: string
    href?: string
  }>
  showRelated?: boolean
  showBreadcrumbs?: boolean
  showFooterLinks?: boolean
  className?: string
}

interface FooterLinkSection {
  title: string
  links: Array<{
    label: string
    href: string
    description?: string
    external?: boolean
  }>
}

/**
 * Comprehensive internal linking component for SEO optimization
 * Implements contextual linking, breadcrumb navigation, and related content
 */
export function InternalLinking({
  currentPath,
  relatedContent = [],
  breadcrumbItems = [],
  showRelated = true,
  showBreadcrumbs = true,
  showFooterLinks = true,
  className
}: InternalLinkingProps) {
  // Default related content based on current path
  const defaultRelatedContent: Record<string, RelatedContent[]> = {
    '/': [
      {
        title: 'GPU Benchmark Test',
        description: 'Start benchmarking your GPU performance with our WebGL volume rendering test',
        href: '/gpu-test',
        type: 'benchmark',
        priority: 'high'
      },
      {
        title: 'How to Use',
        description: 'Learn how to get the most accurate GPU benchmark results',
        href: '/how-to-use',
        type: 'tutorial',
        priority: 'high'
      },
      {
        title: 'Device Performance',
        description: 'Compare GPU performance across different devices and models',
        href: '/devices',
        type: 'comparison',
        priority: 'medium'
      },
      {
        title: 'Glossary',
        description: 'Understand GPU and WebGL terminology used in our benchmark',
        href: '/glossary',
        type: 'reference',
        priority: 'low'
      }
    ],
    '/gpu-test': [
      {
        title: 'How to Use GPU Benchmark',
        description: 'Step-by-step guide to getting accurate benchmark results',
        href: '/how-to-use',
        type: 'tutorial',
        priority: 'high'
      },
      {
        title: 'Device Performance Comparison',
        description: 'See how your GPU compares to other devices',
        href: '/devices',
        type: 'comparison',
        priority: 'high'
      },
      {
        title: 'Understanding Benchmark Results',
        description: 'Learn what your benchmark scores mean',
        href: '/how-to-use#understanding-results',
        type: 'guide',
        priority: 'medium'
      },
      {
        title: 'GPU Glossary',
        description: 'Definitions of GPU and WebGL terms',
        href: '/glossary',
        type: 'reference',
        priority: 'low'
      }
    ],
    '/how-to-use': [
      {
        title: 'Start GPU Benchmark',
        description: 'Run the WebGL volume rendering benchmark test',
        href: '/gpu-test',
        type: 'benchmark',
        priority: 'high'
      },
      {
        title: 'Device Performance Data',
        description: 'Explore benchmark results from other users',
        href: '/devices',
        type: 'comparison',
        priority: 'medium'
      },
      {
        title: 'GPU Terminology',
        description: 'Understand technical terms used in benchmarking',
        href: '/glossary',
        type: 'reference',
        priority: 'low'
      },
      {
        title: 'Volume Rendering Explained',
        description: 'Learn about the 3D rendering technique we use',
        href: '/blog/volume-rendering-explained',
        type: 'guide',
        priority: 'low'
      }
    ],
    '/devices': [
      {
        title: 'GPU Benchmark Test',
        description: 'Test your own GPU with our WebGL benchmark',
        href: '/gpu-test',
        type: 'benchmark',
        priority: 'high'
      },
      {
        title: 'Benchmark Methodology',
        description: 'Learn how we measure and compare GPU performance',
        href: '/how-to-use#methodology',
        type: 'guide',
        priority: 'medium'
      },
      {
        title: 'Leaderboard',
        description: 'See top-performing devices in our global rankings',
        href: '/leaderboard',
        type: 'comparison',
        priority: 'medium'
      },
      {
        title: 'WebGL vs WebGPU',
        description: 'Comparison of graphics APIs used in benchmarking',
        href: '/blog/webgpu-vs-webgl-comparison',
        type: 'reference',
        priority: 'low'
      }
    ],
    '/glossary': [
      {
        title: 'GPU Benchmark Test',
        description: 'Try our WebGL-based GPU performance test',
        href: '/gpu-test',
        type: 'benchmark',
        priority: 'high'
      },
      {
        title: 'How to Use Benchmark',
        description: 'Guide to getting accurate benchmark results',
        href: '/how-to-use',
        type: 'tutorial',
        priority: 'medium'
      },
      {
        title: 'Performance Optimization',
        description: 'Tips for getting the best benchmark scores',
        href: '/blog/webgl-performance-optimization',
        type: 'guide',
        priority: 'medium'
      },
      {
        title: 'Mobile GPU Performance',
        description: 'Understanding mobile GPU benchmarks',
        href: '/blog/mobile-gpu-performance-2024',
        type: 'reference',
        priority: 'low'
      }
    ]
  }

  // Get related content for current path
  const getRelatedContent = () => {
    if (relatedContent.length > 0) return relatedContent

    // Find matching content for current path
    const pathKey = Object.keys(defaultRelatedContent).find(path =>
      currentPath.startsWith(path) || currentPath === path
    )

    return pathKey ? defaultRelatedContent[pathKey] : defaultRelatedContent['/']
  }

  // Get content type styling
  const getContentTypeStyle = (type: RelatedContent['type']) => {
    const styles = {
      tutorial: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      benchmark: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      guide: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      reference: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
      comparison: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    }
    return styles[type]
  }

  // Get priority styling
  const getPriorityStyle = (priority?: RelatedContent['priority']) => {
    if (priority === 'high') return 'border-l-4 border-l-blue-500'
    if (priority === 'medium') return 'border-l-4 border-l-green-500'
    if (priority === 'low') return 'border-l-4 border-l-gray-300'
    return ''
  }

  const footerSections: FooterLinkSection[] = [
    {
      title: 'GPU Benchmark',
      links: [
        { label: 'Start Benchmark', href: '/gpu-test', description: 'Test your GPU performance' },
        { label: 'How to Use', href: '/how-to-use', description: 'Step-by-step guide' },
        { label: 'Device Performance', href: '/devices', description: 'Compare devices' },
        { label: 'Leaderboard', href: '/leaderboard', description: 'Global rankings' }
      ]
    },
    {
      title: 'Resources',
      links: [
        { label: 'GPU Glossary', href: '/glossary', description: 'Technical terms explained' },
        { label: 'Performance Guide', href: '/blog/webgl-performance-optimization', description: 'Optimization tips' },
        { label: 'Methodology', href: '/how-to-use#methodology', description: 'How we benchmark' },
        { label: 'WebGL vs WebGPU', href: '/blog/webgpu-vs-webgl-comparison', description: 'Graphics API comparison' }
      ]
    },
    {
      title: 'Community',
      links: [
        { label: 'GitHub', href: 'https://github.com/yourusername/volume-shader', description: 'Source code', external: true },
        { label: 'Submit Results', href: '/gpu-test', description: 'Share your benchmark' },
        { label: 'Report Issues', href: 'https://github.com/yourusername/volume-shader/issues', description: 'Bug reports', external: true },
        { label: 'Feature Requests', href: 'https://github.com/yourusername/volume-shader/discussions', description: 'Suggest features', external: true }
      ]
    },
    {
      title: 'Support',
      links: [
        { label: 'Privacy Policy', href: '/privacy', description: 'Data protection' },
        { label: 'Terms of Service', href: '/terms', description: 'Usage terms' },
        { label: 'Contact', href: 'mailto:support@volumeshader.dev', description: 'Get help', external: true },
        { label: 'FAQ', href: '/#faq', description: 'Frequently asked questions' }
      ]
    }
  ]

  return (
    <div className={cn("space-y-8", className)}>
      {/* Breadcrumb Navigation */}
      {showBreadcrumbs && breadcrumbItems.length > 1 && (
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center space-x-2 text-sm text-muted-foreground">
            {breadcrumbItems.map((item, index) => {
              const isLast = index === breadcrumbItems.length - 1

              return (
                <li key={index} className="flex items-center space-x-2">
                  {index > 0 && <ChevronRight className="h-4 w-4" />}
                  {item.href && !isLast ? (
                    <Link
                      href={item.href}
                      className="hover:text-foreground transition-colors"
                      prefetch={false}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className={cn(isLast && "text-foreground font-medium")}>
                      {item.label}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>
      )}

      {/* Related Content Section */}
      {showRelated && (
        <section className="bg-muted/50 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">
            Related Content
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getRelatedContent().map((content, index) => (
              <Link
                key={index}
                href={content.href}
                className={cn(
                  "group block p-4 rounded-lg border bg-card hover:bg-accent/50 transition-all duration-200",
                  getPriorityStyle(content.priority)
                )}
                prefetch={false}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-xs font-medium",
                      getContentTypeStyle(content.type)
                    )}>
                      {content.type}
                    </span>
                    {content.priority === 'high' && (
                      <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        Recommended
                      </span>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                </div>
                <h4 className="font-medium mb-1 group-hover:text-primary transition-colors">
                  {content.title}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {content.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Contextual Footer Links */}
      {showFooterLinks && (
        <footer className="border-t pt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {footerSections.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                <h5 className="font-semibold mb-3 text-sm">
                  {section.title}
                </h5>
                <ul className="space-y-2">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <Link
                        href={link.href}
                        className="group flex items-start space-x-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        prefetch={false}
                        {...(link.external && { target: "_blank", rel: "noopener noreferrer" })}
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-1">
                            <span>{link.label}</span>
                            {link.external && (
                              <ExternalLink className="h-3 w-3" />
                            )}
                          </div>
                          {link.description && (
                            <p className="text-xs text-muted-foreground/70 mt-0.5">
                              {link.description}
                            </p>
                          )}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </footer>
      )}
    </div>
  )
}

/**
 * Contextual navigation component for page-specific navigation
 */
export function ContextualNavigation({ currentPath }: { currentPath: string }) {
  const contextualLinks: Record<string, Array<{ label: string; href: string; icon?: string }>> = {
    '/gpu-test': [
      { label: 'Start Test', href: '#start-test', icon: '▶️' },
      { label: 'Test Settings', href: '#settings', icon: '⚙️' },
      { label: 'Results', href: '#results', icon: '📊' },
      { label: 'Compare', href: '#compare', icon: '⚖️' }
    ],
    '/how-to-use': [
      { label: 'Quick Start', href: '#quick-start', icon: '🚀' },
      { label: 'Best Practices', href: '#best-practices', icon: '💡' },
      { label: 'Understanding Results', href: '#results', icon: '📈' },
      { label: 'Troubleshooting', href: '#troubleshooting', icon: '🔧' }
    ],
    '/devices': [
      { label: 'Phone Benchmarks', href: '#phones', icon: '📱' },
      { label: 'PC Benchmarks', href: '#pcs', icon: '💻' },
      { label: 'Compare', href: '#compare', icon: '🔄' },
      { label: 'Top Performers', href: '#top', icon: '🏆' }
    ]
  }

  const links = contextualLinks[currentPath] || []

  if (links.length === 0) return null

  return (
    <nav className="bg-muted/30 rounded-lg p-4 mb-6">
      <h4 className="font-medium mb-3">On this page</h4>
      <ul className="space-y-2 text-sm">
        {links.map((link, index) => (
          <li key={index}>
            <Link
              href={link.href}
              className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors"
              prefetch={false}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * SEO-friendly anchor links for better navigation
 */
export function AnchorNavigation({ sections }: { sections: Array<{ id: string; title: string }> }) {
  return (
    <nav className="flex flex-wrap gap-2 mb-6">
      {sections.map((section) => (
        <Link
          key={section.id}
          href={`#${section.id}`}
          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          prefetch={false}
        >
          {section.title}
        </Link>
      ))}
    </nav>
  )
}

/**
 * Cross-page linking suggestions for SEO
 */
export function CrossPageLinking({ fromPath, toSuggestions }: {
  fromPath: string
  toSuggestions: Array<{
    path: string
    reason: string
    anchorText: string
  }>
}) {
  return (
    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 mb-6">
      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
        🔗 Link Opportunities
      </h4>
      <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
        Consider adding these internal links from this page:
      </p>
      <ul className="space-y-2 text-sm">
        {toSuggestions.map((suggestion, index) => (
          <li key={index} className="flex items-start space-x-2">
            <ArrowRight className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <Link
                href={suggestion.path}
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                prefetch={false}
              >
                {suggestion.anchorText}
              </Link>
              <p className="text-blue-700 dark:text-blue-300 text-xs mt-0.5">
                {suggestion.reason}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Link building suggestions for content creators
 */
export function LinkBuildingSuggestions({ contentType }: { contentType: string }) {
  const suggestions: Record<string, Array<{
    title: string
    description: string
    targetUrl: string
    anchorSuggestions: string[]
  }>> = {
    'blog-post': [
      {
        title: 'Link to GPU Benchmark Tool',
        description: 'When mentioning GPU testing or performance measurement',
        targetUrl: '/gpu-test',
        anchorSuggestions: ['GPU benchmark', 'test your graphics card', 'WebGL benchmark tool']
      },
      {
        title: 'Link to Device Performance Data',
        description: 'When discussing device comparisons or mobile GPU performance',
        targetUrl: '/devices',
        anchorSuggestions: ['device performance', 'mobile GPU benchmarks', 'compare devices']
      },
      {
        title: 'Link to Tutorial Content',
        description: 'When providing how-to guidance or setup instructions',
        targetUrl: '/how-to-use',
        anchorSuggestions: ['how to use', 'getting started guide', 'step-by-step tutorial']
      }
    ],
    'tutorial': [
      {
        title: 'Link to Glossary',
        description: 'When using technical terms that might need explanation',
        targetUrl: '/glossary',
        anchorSuggestions: ['WebGL terminology', 'GPU terms', 'technical glossary']
      },
      {
        title: 'Link to Performance Guide',
        description: 'When discussing optimization or best practices',
        targetUrl: '/blog/webgl-performance-optimization',
        anchorSuggestions: ['performance optimization', 'WebGL best practices', 'optimization tips']
      }
    ]
  }

  const relevantSuggestions = suggestions[contentType] || suggestions['blog-post']

  return (
    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-6">
      <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">
        💡 Link Building Suggestions
      </h4>
      <p className="text-sm text-green-800 dark:text-green-200 mb-3">
        Consider these internal linking opportunities for better SEO:
      </p>
      <div className="space-y-3">
        {relevantSuggestions.map((suggestion, index) => (
          <div key={index} className="border-l-4 border-green-400 pl-3">
            <h5 className="font-medium text-green-900 dark:text-green-100 text-sm">
              {suggestion.title}
            </h5>
            <p className="text-sm text-green-700 dark:text-green-300 mb-2">
              {suggestion.description}
            </p>
            <div className="text-xs text-green-600 dark:text-green-400">
              <strong>Suggested anchor text:</strong> {suggestion.anchorSuggestions.join(', ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Schema-enhanced navigation for better SEO
 */
export function SchemaEnhancedNavigation({ items }: { items: Array<{ name: string; url: string }> }) {
  return (
    <nav itemScope itemType="https://schema.org/SiteNavigationElement">
      <ul className="flex flex-wrap gap-4">
        {items.map((item, index) => (
          <li key={index} itemProp="hasPart" itemScope itemType="https://schema.org/WebPage">
            <Link
              href={item.url}
              itemProp="url"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              prefetch={false}
            >
              <span itemProp="name">{item.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Performance monitoring for internal link clicks
 */
export function trackInternalLinkClick(href: string, source: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', 'internal_link_click', {
      link_url: href,
      link_source: source,
      page_path: window.location.pathname
    })
  }

  console.log('[Internal Link]', { href, source })
}

/**
 * SEO analysis for internal linking structure
 */
export function analyzeInternalLinking() {
  if (typeof window === 'undefined') return null

  const links = document.querySelectorAll('a[href^="/"]')
  const analysis = {
    totalInternalLinks: links.length,
    uniqueUrls: new Set(),
    linkDistribution: {} as Record<string, number>,
    orphanedPages: [] as string[],
    deepLinks: 0,
    shallowLinks: 0
  }

  links.forEach(link => {
    const href = link.getAttribute('href') || ''
    analysis.uniqueUrls.add(href)

    // Count by page section
    const path = href.split('/')[1] || 'home'
    analysis.linkDistribution[path] = (analysis.linkDistribution[path] || 0) + 1

    // Analyze link depth
    const depth = href.split('/').length - 1
    if (depth > 2) analysis.deepLinks++
    else analysis.shallowLinks++
  })

  console.log('[Internal Linking Analysis]', analysis)
  return analysis
}

declare global {
  interface Window {
    gtag?: (...args: any[]) => void
  }
}

export type {
  RelatedContent,
  InternalLinkingProps,
  FooterLinkSection
}