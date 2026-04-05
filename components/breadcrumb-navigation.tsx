import { Link } from '@/navigation'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbNavigationProps {
  items: BreadcrumbItem[]
  className?: string
}

export function BreadcrumbNavigation({ items, className }: BreadcrumbNavigationProps) {
  if (items.length <= 1) return null

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.label,
      ...(item.href && { "item": `https://www.volumeshader.dev${item.href}` })
    }))
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema)
        }}
      />
      <nav
        aria-label="Breadcrumb"
        className={cn("flex items-center space-x-2 text-sm text-muted-foreground", className)}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <div key={index} className="flex items-center space-x-2">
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
            </div>
          )
        })}
      </nav>
    </>
  )
}

// Predefined breadcrumb configurations for common pages
export const breadcrumbConfigs = {
  gpuTest: [
    { label: 'Home', href: '/' },
    { label: 'GPU Benchmark', href: '/gpu-test' }
  ],
  devices: [
    { label: 'Home', href: '/' },
    { label: 'Device Performance', href: '/devices' }
  ],
  leaderboard: [
    { label: 'Home', href: '/' },
    { label: 'Leaderboard', href: '/leaderboard' }
  ],
  howToUse: [
    { label: 'Home', href: '/' },
    { label: 'How to Use', href: '/how-to-use' }
  ],
  glossary: [
    { label: 'Home', href: '/' },
    { label: 'Glossary', href: '/glossary' }
  ]
}