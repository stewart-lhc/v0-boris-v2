'use client'

import * as React from 'react'
import { AlertTriangleIcon, InfoIcon } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type ApiType = 'webgpu' | 'webgl2'

export interface ApiSelectorProps {
  value: ApiType
  onValueChange: (value: ApiType) => void
  webGpuSupported: boolean
  webGl2Supported: boolean
  className?: string
  disabled?: boolean
}

/**
 * API Selector Component
 *
 * Allows users to select between WebGPU (experimental) and WebGL2 APIs.
 * Shows appropriate error/fallback states and supports manual switching.
 *
 * Features:
 * - Dropdown selection with shadcn/ui styling
 * - Support status indicators with badges
 * - Error states for unsupported APIs
 * - Fallback mechanism from WebGPU to WebGL2
 * - Responsive design with dark theme support
 */
export function ApiSelector({
  value,
  onValueChange,
  webGpuSupported,
  webGl2Supported,
  className,
  disabled = false,
}: ApiSelectorProps) {
  const getApiStatus = (api: ApiType) => {
    if (api === 'webgpu') {
      return webGpuSupported ? 'supported' : 'unsupported'
    }
    return webGl2Supported ? 'supported' : 'unsupported'
  }

  const getApiLabel = (api: ApiType) => {
    const baseLabel = api === 'webgpu' ? 'WebGPU' : 'WebGL 2.0'
    const status = getApiStatus(api)

    if (api === 'webgpu' && status === 'supported') {
      return `${baseLabel} (Experimental)`
    }

    return baseLabel
  }

  const getStatusBadge = (api: ApiType) => {
    const status = getApiStatus(api)

    if (status === 'supported') {
      return (
        <Badge
          variant="secondary"
          className="ml-2 text-xs bg-green-500/10 text-green-400 border-green-500/20"
        >
          <InfoIcon className="w-3 h-3 mr-1" />
          Supported
        </Badge>
      )
    }

    return (
      <Badge
        variant="destructive"
        className="ml-2 text-xs"
      >
        <AlertTriangleIcon className="w-3 h-3 mr-1" />
        Unsupported
      </Badge>
    )
  }

  const isCurrentApiUnsupported = getApiStatus(value) === 'unsupported'

  return (
    <div className={cn('space-y-2', className)}>
      <Select
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          id="api-selector"
          className={cn(
            'w-full',
            isCurrentApiUnsupported && 'border-destructive/50 bg-destructive/5'
          )}
        >
          <SelectValue placeholder="Select rendering API">
            <div className="flex items-center">
              {getApiLabel(value)}
              {getStatusBadge(value)}
            </div>
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          <SelectItem
            value="webgpu"
            disabled={!webGpuSupported}
            className="flex items-center justify-between"
          >
            <div className="flex items-center flex-1">
              <div className="flex flex-col">
                <span>WebGPU (Experimental)</span>
                <span className="text-xs text-muted-foreground">
                  Next-generation graphics API
                </span>
              </div>
              {getStatusBadge('webgpu')}
            </div>
          </SelectItem>

          <SelectItem
            value="webgl2"
            disabled={!webGl2Supported}
            className="flex items-center justify-between"
          >
            <div className="flex items-center flex-1">
              <div className="flex flex-col">
                <span>WebGL 2.0</span>
                <span className="text-xs text-muted-foreground">
                  Widely supported graphics API
                </span>
              </div>
              {getStatusBadge('webgl2')}
            </div>
          </SelectItem>
        </SelectContent>
      </Select>

      {isCurrentApiUnsupported && (
        <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 border border-destructive/20">
          <AlertTriangleIcon className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-destructive">
              {value === 'webgpu' ? 'WebGPU Not Supported' : 'WebGL 2.0 Not Supported'}
            </p>
            <p className="text-xs text-muted-foreground">
              {value === 'webgpu'
                ? 'Your browser doesn\'t support WebGPU. Consider switching to WebGL 2.0 or updating to a supported browser.'
                : 'Your browser doesn\'t support WebGL 2.0. Please update your browser or check your graphics drivers.'
              }
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

// Usage example:
/*
function App() {
  const [selectedApi, setSelectedApi] = React.useState<ApiType>('webgpu')

  // Check API support
  const webGpuSupported = 'gpu' in navigator
  const webGl2Supported = (() => {
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2')
      return !!gl
    } catch {
      return false
    }
  })()

  return (
    <ApiSelector
      value={selectedApi}
      onValueChange={setSelectedApi}
      webGpuSupported={webGpuSupported}
      webGl2Supported={webGl2Supported}
    />
  )
}
*/