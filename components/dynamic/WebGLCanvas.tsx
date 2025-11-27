"use client"

import dynamic from 'next/dynamic'
import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'

// 动态导入WebGL组件，减少初始bundle大小
const WebGLCanvasComponent = dynamic(
  () => import('./WebGLCanvasComponent'),
  {
    loading: () => (
      <div className="flex items-center justify-center h-96 bg-black/10 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500" />
          <p className="text-gray-600">Loading GPU Test Engine...</p>
        </div>
      </div>
    ),
    ssr: false // WebGL needs browser environment
  }
)

export default function WebGLCanvas(props: any) {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-96 bg-black/10 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500" />
          <p className="text-gray-600">Initializing...</p>
        </div>
      </div>
    }>
      <WebGLCanvasComponent {...props} />
    </Suspense>
  )
}