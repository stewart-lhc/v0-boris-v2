'use client'

import * as React from 'react'
import { ChevronRightIcon, MonitorIcon, CpuIcon, HardDriveIcon } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface WebGPUInfo {
  adapter: string
  backend: string
  features: string[]
  limits: Record<string, number>
}

export interface WebGLInfo {
  renderer: string
  vendor: string
  version: string
  extensions: string[]
}

export interface SystemInfo {
  browser: string
  browserVersion: string
  os: string
  osVersion?: string
  userAgent: string
}

export interface ResultHeaderProps {
  api: 'webgpu' | 'webgl2'
  webGpuInfo?: WebGPUInfo
  webGlInfo?: WebGLInfo
  systemInfo: SystemInfo
  className?: string
}

/**
 * Result Header Component
 *
 * Displays comprehensive environment information in a clean, organized layout.
 * Shows API, Adapter, Backend, Browser, and OS information with collapsible
 * details for features/limits (WebGPU) or extensions (WebGL).
 *
 * Features:
 * - Responsive information bar with key system details
 * - Collapsible sections for detailed technical information
 * - Dark theme optimized styling with proper contrast
 * - Mobile-first responsive design
 * - Type-safe component with proper TypeScript interfaces
 */
export function ResultHeader({
  api,
  webGpuInfo,
  webGlInfo,
  systemInfo,
  className,
}: ResultHeaderProps) {
  const getApiDisplayName = () => {
    return api === 'webgpu' ? 'WebGPU' : 'WebGL 2.0'
  }

  const getAdapterInfo = () => {
    if (api === 'webgpu' && webGpuInfo) {
      return webGpuInfo.adapter
    }
    if (api === 'webgl2' && webGlInfo) {
      return `${webGlInfo.vendor} ${webGlInfo.renderer}`.trim()
    }
    return 'Unknown'
  }

  const getBackendInfo = () => {
    if (api === 'webgpu' && webGpuInfo) {
      return webGpuInfo.backend
    }
    if (api === 'webgl2' && webGlInfo) {
      return webGlInfo.version
    }
    return 'Unknown'
  }

  const InfoItem = ({
    icon: Icon,
    label,
    value,
    className: itemClassName,
  }: {
    icon: React.ElementType
    label: string
    value: string
    className?: string
  }) => (
    <div className={cn('flex items-center gap-2', itemClassName)}>
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <div className="min-w-0 flex-1">
        <span className="text-xs text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        <p className="text-sm font-medium truncate" title={value}>
          {value}
        </p>
      </div>
    </div>
  )

  const formatLimitValue = (value: number): string => {
    if (value >= 1024 * 1024 * 1024) {
      return `${(value / (1024 * 1024 * 1024)).toFixed(1)}GB`
    }
    if (value >= 1024 * 1024) {
      return `${(value / (1024 * 1024)).toFixed(1)}MB`
    }
    if (value >= 1024) {
      return `${(value / 1024).toFixed(1)}KB`
    }
    return value.toLocaleString()
  }

  return (
    <Card className={cn('w-full', className)}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">
          Environment Information
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Main Info Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/50">
          <InfoItem
            icon={HardDriveIcon}
            label="API"
            value={getApiDisplayName()}
          />
          <InfoItem
            icon={CpuIcon}
            label="Adapter"
            value={getAdapterInfo()}
          />
          <InfoItem
            icon={MonitorIcon}
            label="Backend"
            value={getBackendInfo()}
          />
          <InfoItem
            icon={MonitorIcon}
            label="Browser"
            value={`${systemInfo.browser} ${systemInfo.browserVersion}`}
          />
        </div>

        {/* OS Information */}
        <div className="flex items-center gap-4 p-3 rounded-lg bg-card border">
          <Badge variant="secondary" className="shrink-0">
            OS
          </Badge>
          <span className="text-sm font-medium">
            {systemInfo.os} {systemInfo.osVersion}
          </span>
        </div>

        {/* Detailed Information */}
        <Accordion type="single" collapsible className="w-full">
          {/* WebGPU Features & Limits */}
          {api === 'webgpu' && webGpuInfo && (
            <>
              <AccordionItem value="features">
                <AccordionTrigger className="text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {webGpuInfo.features.length}
                    </Badge>
                    WebGPU Features
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {webGpuInfo.features.map((feature, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="justify-start text-xs font-mono"
                      >
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="limits">
                <AccordionTrigger className="text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {Object.keys(webGpuInfo.limits).length}
                    </Badge>
                    WebGPU Limits
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2">
                    {Object.entries(webGpuInfo.limits).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between p-2 rounded bg-muted/30"
                      >
                        <span className="text-sm font-mono text-muted-foreground">
                          {key}
                        </span>
                        <Badge variant="outline" className="text-xs font-mono">
                          {formatLimitValue(value)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </>
          )}

          {/* WebGL Extensions */}
          {api === 'webgl2' && webGlInfo && (
            <AccordionItem value="extensions">
              <AccordionTrigger className="text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    {webGlInfo.extensions.length}
                  </Badge>
                  WebGL Extensions
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {webGlInfo.extensions.map((extension, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="justify-start text-xs font-mono"
                    >
                      {extension}
                    </Badge>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* User Agent Details */}
          <AccordionItem value="user-agent">
            <AccordionTrigger className="text-sm">
              User Agent Details
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-3 rounded-lg bg-muted/30 font-mono text-xs break-all">
                {systemInfo.userAgent}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  )
}

// Usage example:
/*
function App() {
  const systemInfo: SystemInfo = {
    browser: 'Chrome',
    browserVersion: '120.0.0.0',
    os: 'Windows',
    osVersion: '11',
    userAgent: navigator.userAgent
  }

  const webGpuInfo: WebGPUInfo = {
    adapter: 'NVIDIA GeForce RTX 4090',
    backend: 'D3D12',
    features: ['texture-compression-bc', 'depth32float-stencil8'],
    limits: {
      maxTextureDimension2D: 32768,
      maxBufferSize: 268435456,
    }
  }

  return (
    <ResultHeader
      api="webgpu"
      webGpuInfo={webGpuInfo}
      systemInfo={systemInfo}
    />
  )
}
*/