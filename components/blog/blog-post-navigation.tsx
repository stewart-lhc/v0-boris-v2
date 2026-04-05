'use client'

import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from '@/navigation'

interface BlogPostNavigationProps {
  prev?: {
    title: string
    slug: string
  }
  next?: {
    title: string
    slug: string
  }
}

export function BlogPostNavigation({ prev, next }: BlogPostNavigationProps) {
  return (
    <nav className="flex justify-between items-center py-8 border-t border-border">
      <div className="flex-1">
        {prev && (
          <Link href={`/blog/${prev.slug}`}>
            <Button variant="ghost" className="text-left p-0 h-auto">
              <ChevronLeft className="mr-2 h-4 w-4" />
              <div>
                <div className="text-xs text-muted-foreground">Previous</div>
                <div className="text-sm font-medium">{prev.title}</div>
              </div>
            </Button>
          </Link>
        )}
      </div>

      <div className="flex-1 text-right">
        {next && (
          <Link href={`/blog/${next.slug}`}>
            <Button variant="ghost" className="text-right p-0 h-auto">
              <div>
                <div className="text-xs text-muted-foreground">Next</div>
                <div className="text-sm font-medium">{next.title}</div>
              </div>
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>
    </nav>
  )
}