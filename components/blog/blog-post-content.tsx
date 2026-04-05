'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface BlogPostContentProps {
  content: string
  className?: string
}

export function BlogPostContent({ content, className = '' }: BlogPostContentProps) {
  return (
    <div className={`prose prose-gray dark:prose-invert max-w-none ${className}`}>
      <div dangerouslySetInnerHTML={{ __html: content }} />
    </div>
  )
}