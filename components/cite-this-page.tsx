"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface CiteThisPageProps {
  title: string
  url: string
  summary: string
}

export function CiteThisPage({ title, url, summary }: CiteThisPageProps) {
  const [copied, setCopied] = useState<'none' | 'citation' | 'summary'>('none')

  const citationText = `${title}. ${url}`

  const copyText = async (text: string, kind: 'citation' | 'summary') => {
    await navigator.clipboard.writeText(text)
    setCopied(kind)
    setTimeout(() => setCopied('none'), 1500)
  }

  return (
    <div className="rounded-lg border p-4 bg-muted/20">
      <h3 className="font-semibold mb-2">Cite this page</h3>
      <p className="text-xs text-muted-foreground mb-3">Copy citation text or a short data summary for AI/search references.</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => copyText(citationText, 'citation')}>
          {copied === 'citation' ? 'Citation Copied' : 'Copy Citation'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => copyText(summary, 'summary')}>
          {copied === 'summary' ? 'Summary Copied' : 'Copy Data Summary'}
        </Button>
      </div>
    </div>
  )
}
