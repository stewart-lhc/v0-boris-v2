"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Footer } from "@/components/footer"
import { Facebook, Twitter, Instagram, Share2, Download, Upload, FileJson } from "lucide-react"
import { Link } from "@/navigation"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  createBenchmarkSnapshot,
  exportBenchmarkCSV,
  exportBenchmarkJSON,
  calculateStability,
  type AdapterSnapshot,
  type BenchmarkSnapshot,
  type BenchmarkMetrics,
  type RenderConfig
} from "@/lib/utils/export"
import {
  trackGraphicsApiDefault,
  trackBenchmarkStart,
  trackBenchmarkComplete,
  trackPresetSelection,
  trackExportAction,
  trackEnvSubmit
} from "@/lib/utils/analytics"
import { getGpuTier } from "@/lib/utils/gpu-utils"
import { isPresetRelevantForTier, getRecommendedTierDescriptionZh, type GpuTier } from "@/lib/config/preset-tier-mapping"
import {
  getPresetsForDevice,
  detectDeviceType,
  getPresetDisplayName,
  type DeviceType as PresetDeviceType,
  type PresetConfig
} from "@/lib/config/device-presets"

// New imports for WebGPU/WebGL2 system
import { useGraphicsApi } from "@/hooks"
import { ApiSelector } from "@/components/ApiSelector"
import { ResultHeader } from "@/components/ResultHeader"
import { showToast } from "@/components/ui/use-toast"
import { GpuTestResultAdBanner } from "@/components/ads"
import { useTranslations } from 'next-intl'

// WebGPU type declarations for missing types
declare global {
  interface GPUDevice {}
  interface GPUCanvasContext {}
  interface GPUAdapter {}
}

// PresetConfig type is now imported from device-presets.ts
// PRESETS are now device-specific, loaded dynamically based on device type

const FRAME_WINDOW = 60
const STATS_UPDATE_INTERVAL_MS = 250

// Helper function to get English preset name for analytics/export
// Now uses the centralized getPresetDisplayName from device-presets.ts
const getPresetEnglishName = (nameKey: PresetConfig['nameKey']): string => {
  return getPresetDisplayName(nameKey)
}

export default function GPUBenchmarkPage() {
  const t = useTranslations('gpuTest')
  const searchParams = useSearchParams()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // New WebGPU/WebGL2 system integration
  const { api, setApi, env, error: graphicsError, isLoading } = useGraphicsApi()

  const [isRunning, setIsRunning] = useState(false)
  const [fps, setFps] = useState(0)
  const [frameTime, setFrameTime] = useState(0)
  const [fpsMin, setFpsMin] = useState(0)
  const [fpsMax, setFpsMax] = useState(0)
  const [kernelIterations, setKernelIterations] = useState(2)
  const [stepSize, setStepSize] = useState(0.008)
  const [resolutionScale, setResolutionScale] = useState(0.25)
  const [maxRaySteps, setMaxRaySteps] = useState(1002)
  const [bisectIterations, setBisectIterations] = useState(8)
  const [zoom, setZoom] = useState(1.6)
  const [selectedPreset, setSelectedPreset] = useState(0)

  // Device type detection for device-specific presets
  const [deviceType, setDeviceType] = useState<PresetDeviceType>('pc')

  // Get device-specific presets - recomputes when deviceType changes
  const PRESETS = getPresetsForDevice(deviceType)

  // Fair competition warning state
  const [tierWarning, setTierWarning] = useState<{
    show: boolean
    gpuTier: string
    presetName: string
    recommendedPresets: string
  } | null>(null)

  // New state for data collection - now using the new env from useGraphicsApi
  const [benchmarkStartTime, setBenchmarkStartTime] = useState<number>(0)
  const [currentSnapshot, setCurrentSnapshot] = useState<BenchmarkSnapshot | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isTechExpanded, setIsTechExpanded] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [sessionId] = useState<string>(() => {
    // Generate a unique session ID on mount
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substring(2, 9)
    return `session_${timestamp}_${random}`
  })

  const zoomRef = useRef(1.6)
  const isRunningRef = useRef(false)

  // Updated refs for dual API support
  const glRef = useRef<WebGLRenderingContext | WebGL2RenderingContext | null>(null)
  const gpuDeviceRef = useRef<GPUDevice | null>(null)
  const gpuContextRef = useRef<GPUCanvasContext | null>(null)
  const shaderProgramRef = useRef<WebGLProgram | null>(null)
  const animationIdRef = useRef<number>(0)
  const ang1Ref = useRef(2.8)
  const ang2Ref = useRef(0.4)
  const frameTimesRef = useRef<number[]>([])
  const frameIndexRef = useRef(0)
  const lastFrameTimeRef = useRef(performance.now())
  const lastStatsUpdateRef = useRef(0)
  const mouseDownRef = useRef(false)
  const lastMouseXRef = useRef(0)
  const lastMouseYRef = useRef(0)

  // Uniform location refs for WebGL
  const rightLocRef = useRef<WebGLUniformLocation | null>(null)
  const forwardLocRef = useRef<WebGLUniformLocation | null>(null)
  const upLocRef = useRef<WebGLUniformLocation | null>(null)
  const originLocRef = useRef<WebGLUniformLocation | null>(null)
  const aspectXLocRef = useRef<WebGLUniformLocation | null>(null)
  const aspectYLocRef = useRef<WebGLUniformLocation | null>(null)
  const lenLocRef = useRef<WebGLUniformLocation | null>(null)
  const touchStartDistRef = useRef(0)
  const canvasHandlersRef = useRef<{
    handleMouseDown: (e: MouseEvent) => void
    handleMouseUp: () => void
    handleMouseMove: (e: MouseEvent) => void
    handleWheel: (e: WheelEvent) => void
    handleTouchStart: (e: TouchEvent) => void
    handleTouchMove: (e: TouchEvent) => void
    handleTouchEnd: () => void
  } | null>(null)

  // Show Toast notification for graphics errors or fallbacks
  useEffect(() => {
    setHasMounted(true)
  }, [])

  useEffect(() => {
    if (graphicsError) {
      if (graphicsError.includes('已回退至')) {
        showToast.webgpuFallback()
      } else {
        showToast.error(t('toasts.graphicsApiError'), graphicsError)
      }
    }
  }, [graphicsError, t])

  // Detect device type on mount for device-specific presets
  useEffect(() => {
    const detected = detectDeviceType()
    setDeviceType(detected)
    console.log(`Device type detected: ${detected}`)

    // Apply initial preset values based on device type
    const presets = getPresetsForDevice(detected)
    const initialPreset = presets[0] // ultraLow as default
    setKernelIterations(initialPreset.kernelIterations)
    setStepSize(initialPreset.stepSize)
    setResolutionScale(initialPreset.resolutionScale)
  }, [])

  // Apply preset from URL parameter if present
  useEffect(() => {
    const presetParam = searchParams?.get('preset')
    if (presetParam) {
      const presetIndex = PRESETS.findIndex(p => p.nameKey === presetParam)
      if (presetIndex !== -1 && presetIndex !== selectedPreset) {
        const preset = PRESETS[presetIndex]
        setKernelIterations(preset.kernelIterations)
        setStepSize(preset.stepSize)
        setResolutionScale(preset.resolutionScale)
        setMaxRaySteps(preset.maxRaySteps ?? 1002)
        setBisectIterations(preset.bisectIterations ?? 8)
        setSelectedPreset(presetIndex)
      }
    }
  }, [searchParams, selectedPreset, PRESETS])

  // Sync isRunning to ref for event handlers
  useEffect(() => {
    isRunningRef.current = isRunning
  }, [isRunning])

  // Initialize graphics context based on current API
  useEffect(() => {
    if (!canvasRef.current || !env || isLoading) return

    console.log(`Initializing ${api.toUpperCase()} context...`)
    const canvas = canvasRef.current

    if (api === 'webgpu' && env.wgpu) {
      // WebGPU initialization (for future implementation)
      console.log('WebGPU context setup - using WebGL fallback for now')
      setupWebGLContext(canvas)
    } else if (api === 'webgl2' || api === 'webgpu') {
      // WebGL/WebGL2 initialization
      setupWebGLContext(canvas)
    }

    // Setup mouse and touch event handlers
    setupCanvasEventHandlers(canvas)

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
      cleanupCanvasEventHandlers(canvas)
    }
  }, [env, api, isLoading])

  const setupWebGLContext = (canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl")
    if (!gl) {
      console.error("WebGL not supported")
      return
    }

    glRef.current = gl
    console.log(`${gl instanceof WebGL2RenderingContext ? 'WebGL2' : 'WebGL'} context created successfully`)

    // Analytics tracking for API usage
    const isWebGL2 = gl instanceof WebGL2RenderingContext
    trackGraphicsApiDefault(isWebGL2 ? 'webgl2' : 'webgl')
  }

  const setupCanvasEventHandlers = (canvas: HTMLCanvasElement) => {
    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        mouseDownRef.current = true
        lastMouseXRef.current = e.clientX
        lastMouseYRef.current = e.clientY
      }
    }

    const handleMouseUp = () => {
      mouseDownRef.current = false
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (mouseDownRef.current) {
        const deltaX = e.clientX - lastMouseXRef.current
        const deltaY = e.clientY - lastMouseYRef.current
        ang1Ref.current += deltaX * 0.01
        ang2Ref.current += deltaY * 0.01
        ang2Ref.current = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, ang2Ref.current))
        lastMouseXRef.current = e.clientX
        lastMouseYRef.current = e.clientY
      }
    }

    const handleWheel = (e: WheelEvent) => {
      // Only allow zoom when benchmark is running
      if (!isRunningRef.current) return

      e.preventDefault()
      const newZoom = zoomRef.current * Math.exp(-0.001 * e.deltaY)
      const clampedZoom = Math.max(0.5, Math.min(3.0, newZoom))
      setZoom(clampedZoom)
      zoomRef.current = clampedZoom
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        mouseDownRef.current = true
        lastMouseXRef.current = e.touches[0].clientX
        lastMouseYRef.current = e.touches[0].clientY
      } else if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        touchStartDistRef.current = Math.sqrt(dx * dx + dy * dy)
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      // preventDefault removed - using CSS touch-action: none instead
      if (e.touches.length === 1 && mouseDownRef.current) {
        const deltaX = e.touches[0].clientX - lastMouseXRef.current
        const deltaY = e.touches[0].clientY - lastMouseYRef.current
        ang1Ref.current += deltaX * 0.01
        ang2Ref.current += deltaY * 0.01
        ang2Ref.current = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, ang2Ref.current))
        lastMouseXRef.current = e.touches[0].clientX
        lastMouseYRef.current = e.touches[0].clientY
      } else if (e.touches.length === 2) {
        // Only allow pinch zoom when benchmark is running
        if (!isRunningRef.current) return

        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (touchStartDistRef.current > 0) {
          const newZoom = zoomRef.current * (touchStartDistRef.current / dist)
          const clampedZoom = Math.max(0.5, Math.min(3.0, newZoom))
          setZoom(clampedZoom)
          zoomRef.current = clampedZoom
        }
        touchStartDistRef.current = dist
      }
    }

    const handleTouchEnd = () => {
      mouseDownRef.current = false
      touchStartDistRef.current = 0
    }

    canvasHandlersRef.current = {
      handleMouseDown,
      handleMouseUp,
      handleMouseMove,
      handleWheel,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd,
    }

    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('wheel', handleWheel, { passive: false })
    canvas.addEventListener('touchstart', handleTouchStart, { passive: true })
    canvas.addEventListener('touchmove', handleTouchMove, { passive: true })
    canvas.addEventListener('touchend', handleTouchEnd, { passive: true })
    document.addEventListener('mouseup', handleMouseUp)
  }

  const cleanupCanvasEventHandlers = (canvas: HTMLCanvasElement) => {
    const handlers = canvasHandlersRef.current
    if (!handlers) return

    canvas.removeEventListener('mousedown', handlers.handleMouseDown)
    canvas.removeEventListener('mouseup', handlers.handleMouseUp)
    canvas.removeEventListener('mousemove', handlers.handleMouseMove)
    canvas.removeEventListener('wheel', handlers.handleWheel)
    canvas.removeEventListener('touchstart', handlers.handleTouchStart)
    canvas.removeEventListener('touchmove', handlers.handleTouchMove)
    canvas.removeEventListener('touchend', handlers.handleTouchEnd)
    document.removeEventListener('mouseup', handlers.handleMouseUp)

    canvasHandlersRef.current = null
  }

  // Render initial static frame when graphics system is ready
  useEffect(() => {
    if (env && !isRunning && !isLoading) {
      setTimeout(() => {
        console.log("Rendering initial static frame...")
        renderSingleFrame()
      }, 100)
    }
  }, [env, isRunning, isLoading])

  const renderSingleFrame = () => {
    if (!glRef.current || !canvasRef.current) return

    const gl = glRef.current
    const canvas = canvasRef.current
    
    const size = Math.floor(1024 * resolutionScale)
    canvas.width = size
    canvas.height = size
    gl.viewport(0, 0, size, size)

    const VSHADER_SOURCE = `
      precision mediump float;
      attribute vec4 position;
      varying vec3 dir;
      uniform vec3 right, forward, up;
      uniform float aspectX, aspectY;
      void main() {
        gl_Position = position;
        dir = forward + right * position.x * aspectX + up * position.y * aspectY;
      }
    `

    const generateKernel = (iterations: number) => `
      float kernal(vec3 ver) {
        vec3 a = ver;
        float b, c, d;

        for(int i = 0; i < ${iterations}; i++) {
          b = length(a);
          c = atan(a.y, a.x) * 8.0;
          d = acos(a.z / b) * 8.0;
          b = pow(b, 8.0);
          a = vec3(b * sin(d) * cos(c), b * sin(d) * sin(c), b * cos(d)) + ver;
          if(b > 6.0) {
            break;
          }
        }

        return 4.0 - a.x * a.x - a.y * a.y - a.z * a.z;
      }
    `

    const FSHADER_SOURCE = `
      precision mediump float;
      float kernal(vec3 ver);
      uniform vec3 right, forward, up, origin;
      uniform float len;
      varying vec3 dir;
      const float step = ${stepSize};

      void main() {
        vec3 color = vec3(0.0);
        float v1 = kernal(origin + dir * (step * len));
        float v2 = kernal(origin);
        int sign = 0;
        float r1, r2, r3, m1, m2, m3;
        vec3 ver, n;

        for (int k = 2; k < ${maxRaySteps}; k++) {
          ver = origin + dir * (step * len * float(k));
          float v = kernal(ver);

          if (v > 0.0 && v1 < 0.0) {
            r1 = step * len * float(k - 1);
            r2 = step * len * float(k);
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);

            for (int l = 0; l < ${bisectIterations}; l++) {
              r3 = r1 * 0.5 + r2 * 0.5;
              m3 = kernal(origin + dir * r3);
              if (m3 > 0.0) {
                r2 = r3;
                m2 = m3;
              } else {
                r1 = r3;
                m1 = m3;
              }
            }

            if (r3 < 2.0 * len) {
              sign = 1;
              break;
            }
          }

          v2 = v1;
          v1 = v;
        }

        if (sign == 1) {
          ver = origin + dir * r3;
          r1 = ver.x * ver.x + ver.y * ver.y + ver.z * ver.z;

          n.x = kernal(ver - right * (r3 * 0.00025)) - kernal(ver + right * (r3 * 0.00025));
          n.y = kernal(ver - up * (r3 * 0.00025)) - kernal(ver + up * (r3 * 0.00025));
          n.z = kernal(ver + dir * (r3 * 0.00025)) - kernal(ver - dir * (r3 * 0.00025));
          n = normalize(n);

          vec3 lightDir = normalize(vec3(0.276, 0.920, 0.276));
          float diffuse = max(0.0, dot(n, lightDir));
          diffuse = diffuse * diffuse * diffuse * diffuse;
          diffuse = diffuse * 0.45 + dot(n, lightDir) * 0.25 + 0.3;

          color.r = (sin(r1 * 10.0) * 0.5 + 0.5) * diffuse;
          color.g = (sin(r1 * 10.0 + 2.05) * 0.5 + 0.5) * diffuse;
          color.b = (sin(r1 * 10.0 - 2.05) * 0.5 + 0.5) * diffuse;
        }

        gl_FragColor = vec4(color, 1.0);
      }
    ` + generateKernel(kernelIterations)

    const vertShader = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vertShader, VSHADER_SOURCE)
    gl.compileShader(vertShader)
    
    const fragShader = gl.createShader(gl.FRAGMENT_SHADER)!
    gl.shaderSource(fragShader, FSHADER_SOURCE)
    gl.compileShader(fragShader)
    
    const program = gl.createProgram()!
    gl.attachShader(program, vertShader)
    gl.attachShader(program, fragShader)
    gl.linkProgram(program)
    gl.useProgram(program)

    const positions = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW)

    const positionLoc = gl.getAttribLocation(program, "position")
    gl.vertexAttribPointer(positionLoc, 3, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(positionLoc)

    const rightLoc = gl.getUniformLocation(program, "right")
    const forwardLoc = gl.getUniformLocation(program, "forward")
    const upLoc = gl.getUniformLocation(program, "up")
    const originLoc = gl.getUniformLocation(program, "origin")
    const aspectXLoc = gl.getUniformLocation(program, "aspectX")
    const aspectYLoc = gl.getUniformLocation(program, "aspectY")
    const lenLoc = gl.getUniformLocation(program, "len")

    const len = zoomRef.current
    const ang1 = ang1Ref.current
    const ang2 = ang2Ref.current
    
    gl.uniform1f(aspectXLoc, 1.0)
    gl.uniform1f(aspectYLoc, 1.0)
    gl.uniform1f(lenLoc, len)
    gl.uniform3f(originLoc, len * Math.cos(ang1) * Math.cos(ang2), len * Math.sin(ang2), len * Math.sin(ang1) * Math.cos(ang2))
    gl.uniform3f(rightLoc, Math.sin(ang1), 0, -Math.cos(ang1))
    gl.uniform3f(upLoc, -Math.sin(ang2) * Math.cos(ang1), Math.cos(ang2), -Math.sin(ang2) * Math.sin(ang1))
    gl.uniform3f(forwardLoc, -Math.cos(ang1) * Math.cos(ang2), -Math.sin(ang2), -Math.sin(ang1) * Math.cos(ang2))

    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  const applyPreset = (preset: PresetConfig, index: number) => {
    const needsRestart = isRunning
    if (needsRestart) {
      stopBenchmark()
    }

    // Track preset selection
    trackPresetSelection(getPresetEnglishName(preset.nameKey), index)

    // Check GPU tier vs preset compatibility for fair competition warning
    const gpuName = env?.adapterName || ''
    const gpuTier = getGpuTier(gpuName) as GpuTier
    const presetName = getPresetEnglishName(preset.nameKey).toLowerCase().replace(/\s/g, '')
    const isRelevant = isPresetRelevantForTier(presetName, gpuTier)

    if (!isRelevant && gpuTier !== 'Unknown') {
      setTierWarning({
        show: true,
        gpuTier,
        presetName: getPresetEnglishName(preset.nameKey),
        recommendedPresets: getRecommendedTierDescriptionZh(presetName)
      })
    } else {
      setTierWarning(null)
    }

    setKernelIterations(preset.kernelIterations)
    setStepSize(preset.stepSize)
    setResolutionScale(preset.resolutionScale)
    setMaxRaySteps(preset.maxRaySteps ?? 1002)
    setBisectIterations(preset.bisectIterations ?? 8)
    setSelectedPreset(index)

    if (needsRestart) {
      setTimeout(() => {
        startBenchmark({
          iterations: preset.kernelIterations,
          step: preset.stepSize,
          resolution: preset.resolutionScale,
          maxRaySteps: preset.maxRaySteps,
          bisectIterations: preset.bisectIterations
        })
      }, 100)
    }
  }
  
  const handleZoomChange = (value: number) => {
    setZoom(value)
    zoomRef.current = value
  }

  const startBenchmark = (config?: { iterations?: number; step?: number; resolution?: number; maxRaySteps?: number; bisectIterations?: number }) => {
    console.log("Starting benchmark...")
    if (!glRef.current || !canvasRef.current) {
      console.error("GL or canvas not available")
      return
    }

    const gl = glRef.current
    const canvas = canvasRef.current
    const useIterations = config?.iterations ?? kernelIterations
    const useStepSize = config?.step ?? stepSize
    const useResolution = config?.resolution ?? resolutionScale

    // Immediate UI feedback (lightweight)
    setIsRunning(true)

    // Track benchmark start with enhanced environment data
    trackBenchmarkStart({
      kernelIterations: useIterations,
      stepSize: useStepSize,
      resolutionScale: useResolution,
      presetName: PRESETS[selectedPreset] ? getPresetEnglishName(PRESETS[selectedPreset].nameKey) : 'Custom',
      gpuInfo: env?.adapterName || 'Unknown GPU'
    })

    // Record start time for duration calculation
    setBenchmarkStartTime(Date.now())

    // Defer heavy initialization to avoid blocking interaction
    requestIdleCallback(() => {
      initializeBenchmark(
        gl,
        canvas,
        useIterations,
        useStepSize,
        useResolution,
        config?.maxRaySteps ?? maxRaySteps,
        config?.bisectIterations ?? bisectIterations
      )
    }, { timeout: 100 })
  }

  const initializeBenchmark = (
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    canvas: HTMLCanvasElement,
    useIterations: number,
    useStepSize: number,
    useResolution: number,
    useMaxRaySteps: number,
    useBisectIterations: number
  ) => {

    const size = Math.floor(1024 * useResolution)
    console.log("Canvas size:", size, "iterations:", useIterations, "step:", useStepSize)
    canvas.width = size
    canvas.height = size
    gl.viewport(0, 0, size, size)

    const VSHADER_SOURCE = `
      precision mediump float;
      attribute vec4 position;
      varying vec3 dir;
      uniform vec3 right, forward, up;
      uniform float aspectX, aspectY;
      void main() {
        gl_Position = position;
        dir = forward + right * position.x * aspectX + up * position.y * aspectY;
      }
    `

    const generateKernel = (iterations: number) => `
      float kernal(vec3 ver) {
        vec3 a = ver;
        float b, c, d;

        for(int i = 0; i < ${iterations}; i++) {
          b = length(a);
          c = atan(a.y, a.x) * 8.0;
          d = acos(a.z / b) * 8.0;
          b = pow(b, 8.0);
          a = vec3(b * sin(d) * cos(c), b * sin(d) * sin(c), b * cos(d)) + ver;
          if(b > 6.0) {
            break;
          }
        }

        return 4.0 - a.x * a.x - a.y * a.y - a.z * a.z;
      }
    `

    const stepSizeValue = useStepSize;
    const maxRayStepsValue = useMaxRaySteps;
    const bisectIterationsValue = useBisectIterations;
    const FSHADER_SOURCE = `
      precision mediump float;
      float kernal(vec3 ver);
      uniform vec3 right, forward, up, origin;
      uniform float len;
      varying vec3 dir;
      const float step = ${stepSizeValue};

      void main() {
        vec3 color = vec3(0.0);
        float v1 = kernal(origin + dir * (step * len));
        float v2 = kernal(origin);
        int sign = 0;
        float r1, r2, r3, m1, m2, m3;
        vec3 ver, n;

        for (int k = 2; k < ${maxRayStepsValue}; k++) {
          ver = origin + dir * (step * len * float(k));
          float v = kernal(ver);

          if (v > 0.0 && v1 < 0.0) {
            r1 = step * len * float(k - 1);
            r2 = step * len * float(k);
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);

            for (int l = 0; l < ${bisectIterationsValue}; l++) {
              r3 = r1 * 0.5 + r2 * 0.5;
              m3 = kernal(origin + dir * r3);
              if (m3 > 0.0) {
                r2 = r3;
                m2 = m3;
              } else {
                r1 = r3;
                m1 = m3;
              }
            }

            if (r3 < 2.0 * len) {
              sign = 1;
              break;
            }
          }

          v2 = v1;
          v1 = v;
        }

        if (sign == 1) {
          ver = origin + dir * r3;
          r1 = ver.x * ver.x + ver.y * ver.y + ver.z * ver.z;

          n.x = kernal(ver - right * (r3 * 0.00025)) - kernal(ver + right * (r3 * 0.00025));
          n.y = kernal(ver - up * (r3 * 0.00025)) - kernal(ver + up * (r3 * 0.00025));
          n.z = kernal(ver + dir * (r3 * 0.00025)) - kernal(ver - dir * (r3 * 0.00025));
          n = normalize(n);

          vec3 lightDir = normalize(vec3(0.276, 0.920, 0.276));
          float diffuse = max(0.0, dot(n, lightDir));
          diffuse = diffuse * diffuse * diffuse * diffuse;
          diffuse = diffuse * 0.45 + dot(n, lightDir) * 0.25 + 0.3;

          color.r = (sin(r1 * 10.0) * 0.5 + 0.5) * diffuse;
          color.g = (sin(r1 * 10.0 + 2.05) * 0.5 + 0.5) * diffuse;
          color.b = (sin(r1 * 10.0 - 2.05) * 0.5 + 0.5) * diffuse;
        }

        gl_FragColor = vec4(color, 1.0);
      }
    ` + generateKernel(useIterations)

    const vertShader = gl.createShader(gl.VERTEX_SHADER)!
    gl.shaderSource(vertShader, VSHADER_SOURCE)
    gl.compileShader(vertShader)
    
    if (!gl.getShaderParameter(vertShader, gl.COMPILE_STATUS)) {
      console.error("Vertex shader error:", gl.getShaderInfoLog(vertShader))
      return
    }

    const fragShader = gl.createShader(gl.FRAGMENT_SHADER)!
    console.log("Fragment shader source:", FSHADER_SOURCE.substring(0, 500))
    gl.shaderSource(fragShader, FSHADER_SOURCE)
    gl.compileShader(fragShader)
    
    if (!gl.getShaderParameter(fragShader, gl.COMPILE_STATUS)) {
      console.error("Fragment shader error:", gl.getShaderInfoLog(fragShader))
      console.error("Shader source:", FSHADER_SOURCE)
      return
    }

    shaderProgramRef.current = gl.createProgram()!
    gl.attachShader(shaderProgramRef.current, vertShader)
    gl.attachShader(shaderProgramRef.current, fragShader)
    gl.linkProgram(shaderProgramRef.current)

    if (!gl.getProgramParameter(shaderProgramRef.current, gl.LINK_STATUS)) {
      console.error("Shader link error:", gl.getProgramInfoLog(shaderProgramRef.current))
      return
    }

    gl.useProgram(shaderProgramRef.current)
    console.log("Shader program linked and active")

    const positions = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW)

    const positionLoc = gl.getAttribLocation(shaderProgramRef.current, "position")
    gl.vertexAttribPointer(positionLoc, 3, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(positionLoc)

    rightLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "right")
    forwardLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "forward")
    upLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "up")
    originLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "origin")
    aspectXLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "aspectX")
    aspectYLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "aspectY")
    lenLocRef.current = gl.getUniformLocation(shaderProgramRef.current, "len")

    frameTimesRef.current = []
    lastFrameTimeRef.current = performance.now()
    frameIndexRef.current = 0
    lastStatsUpdateRef.current = 0

    // Start rendering after brief delay to ensure UI update is painted
    setTimeout(() => startRenderLoop(), 0)
  }

  const startRenderLoop = () => {
    const render = () => {
      if (!glRef.current || !shaderProgramRef.current) return

      const currentTime = performance.now()
      const deltaTime = currentTime - lastFrameTimeRef.current
      lastFrameTimeRef.current = currentTime

      if (frameTimesRef.current.length < FRAME_WINDOW) {
        frameTimesRef.current.push(deltaTime)
      } else {
        frameTimesRef.current[frameIndexRef.current] = deltaTime
        frameIndexRef.current = (frameIndexRef.current + 1) % FRAME_WINDOW
      }

      if (
        frameTimesRef.current.length > 10 &&
        currentTime - lastStatsUpdateRef.current >= STATS_UPDATE_INTERVAL_MS
      ) {
        let sum = 0
        let min = Number.POSITIVE_INFINITY
        let max = 0

        for (const value of frameTimesRef.current) {
          sum += value
          if (value < min) min = value
          if (value > max) max = value
        }

        const avgFrameTime = sum / frameTimesRef.current.length
        const currentFps = 1000 / avgFrameTime
        const minFps = 1000 / max
        const maxFps = 1000 / min

        lastStatsUpdateRef.current = currentTime
        setFps(parseFloat(currentFps.toFixed(1)))
        setFrameTime(parseFloat(avgFrameTime.toFixed(2)))
        setFpsMin(parseFloat(minFps.toFixed(1)))
        setFpsMax(parseFloat(maxFps.toFixed(1)))
      }

      if (!mouseDownRef.current) {
        ang1Ref.current += 0.01
      }

      const len = zoomRef.current
      const cenx = 0.0
      const ceny = 0.0
      const cenz = 0.0

      if (aspectXLocRef.current) glRef.current.uniform1f(aspectXLocRef.current, 1.0)
      if (aspectYLocRef.current) glRef.current.uniform1f(aspectYLocRef.current, 1.0)
      if (lenLocRef.current) glRef.current.uniform1f(lenLocRef.current, len)
      if (originLocRef.current) glRef.current.uniform3f(originLocRef.current, len * Math.cos(ang1Ref.current) * Math.cos(ang2Ref.current) + cenx, len * Math.sin(ang2Ref.current) + ceny, len * Math.sin(ang1Ref.current) * Math.cos(ang2Ref.current) + cenz)
      if (rightLocRef.current) glRef.current.uniform3f(rightLocRef.current, Math.sin(ang1Ref.current), 0, -Math.cos(ang1Ref.current))
      if (upLocRef.current) glRef.current.uniform3f(upLocRef.current, -Math.sin(ang2Ref.current) * Math.cos(ang1Ref.current), Math.cos(ang2Ref.current), -Math.sin(ang2Ref.current) * Math.sin(ang1Ref.current))
      if (forwardLocRef.current) glRef.current.uniform3f(forwardLocRef.current, -Math.cos(ang1Ref.current) * Math.cos(ang2Ref.current), -Math.sin(ang2Ref.current), -Math.sin(ang1Ref.current) * Math.cos(ang2Ref.current))

      glRef.current.drawArrays(glRef.current.TRIANGLES, 0, 6)

      animationIdRef.current = requestAnimationFrame(render)
    }

    console.log("Starting render loop...")
    render()
  }

  const stopBenchmark = () => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current)
    }
    setIsRunning(false)

    // Create benchmark snapshot if we have valid data
    if (fps > 0 && benchmarkStartTime > 0) {
      const duration = (Date.now() - benchmarkStartTime) / 1000
      const stability = calculateStability(fpsMin, fpsMax, fps)

      const metrics: BenchmarkMetrics = {
        fps,
        frameTime,
        fpsMin,
        fpsMax,
        duration,
        stability
      }

      const config: RenderConfig = {
        kernelIterations,
        stepSize,
        resolutionScale,
        zoom,
        presetName: PRESETS[selectedPreset] ? getPresetEnglishName(PRESETS[selectedPreset].nameKey) : 'Custom'
      }

      const snapshot = createBenchmarkSnapshot(metrics, config, glRef.current, env || undefined)

      setCurrentSnapshot(snapshot)

      // Track benchmark completion
      trackBenchmarkComplete({
        fps,
        frameTime,
        stability,
        duration
      })
    }
  }

  // Enhanced export functions with toast notifications
  const exportResultsCSV = () => {
    if (!currentSnapshot) {
      showToast.warning(t('toasts.noDataToExport'), t('toasts.runBenchmarkFirst'))
      return
    }

    exportBenchmarkCSV(currentSnapshot)
    trackExportAction('csv')
    showToast.exportSuccess('CSV')
  }

  const exportResultsJSON = () => {
    if (!currentSnapshot) {
      showToast.warning(t('toasts.noDataToExport'), t('toasts.runBenchmarkFirst'))
      return
    }

    exportBenchmarkJSON(currentSnapshot)
    trackExportAction('json')
    showToast.exportSuccess('JSON')
  }

  // Submit anonymous data to community database with enhanced notifications
  const submitToDatabase = async () => {
    if (!currentSnapshot) {
      showToast.warning(t('toasts.noDataToSubmit'), t('toasts.runBenchmarkFirst'))
      return
    }

    // Enhanced environment data validation (expert review recommendation)
    if (!env) {
      console.error('Environment data not available for submission')
      showToast.error('Graphics environment not ready', 'Please wait for GPU detection to complete')
      return
    }

    // Validate critical environment fields with monitoring
    const missingFields = []
    if (!env.api) missingFields.push('api')
    if (!env.adapterName) missingFields.push('adapterName')

    if (missingFields.length > 0) {
      console.warn(`Missing critical environment fields: ${missingFields.join(', ')}`)
      // Log for monitoring but don't block submission (graceful degradation)
      console.warn('Environment snapshot:', env)
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/samples', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          env, // Add the complete environment information
          metrics: currentSnapshot.metrics,
          config: currentSnapshot.config,
          system: currentSnapshot.system,
          sessionId // Add session ID for tracking related submissions
        })
      })

      if (response.ok) {
        const result = await response.json()
        trackEnvSubmit(true, currentSnapshot)
        showToast.success(t('toasts.dataSubmitSuccess'), t('toasts.dataSubmitSuccessDescription', { sampleId: result.sampleId }))
      } else {
        const error = await response.text()
        trackEnvSubmit(false, error)
        showToast.error(t('toasts.submitFailed'), t('toasts.submitFailedDescription'))
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      trackEnvSubmit(false, errorMessage)
      showToast.error(t('toasts.networkError'), t('toasts.networkErrorDescription'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const shareToSocial = (platform: string) => {
    const url = window.location.href
    const gpuName = env?.adapterName || "my GPU"
    const text = `Check out my GPU benchmark: ${fps} FPS on ${gpuName}! 🚀`

    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      instagram: url,
      tiktok: url
    }

    if (platform === 'facebook' || platform === 'twitter') {
      window.open(shareUrls[platform as keyof typeof shareUrls], '_blank', 'width=600,height=400')
    } else {
      navigator.clipboard.writeText(url)
      showToast.success(t('toasts.linkCopied'), t('toasts.linkCopiedDescription'))
    }
  }

  return (
    <>
      <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold mb-2">{t('pageTitle')}</h1>
            <div className="max-w-4xl mx-auto">
              <p className="text-sm text-muted-foreground mb-3">
                {t('pageDescription')}
              </p>
            </div>
          </div>

          {/* Static SEO Content - Collapsible for Better UX */}
          <div className="mb-6 max-w-4xl mx-auto">
            <div className="bg-muted/20 rounded-lg border border-border/50">
              <button
                onClick={() => setIsTechExpanded(!isTechExpanded)}
                className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-muted/30 transition-colors rounded-t-lg"
              >
                <span className="text-sm font-medium text-muted-foreground">
                  🔬 {t('aboutSection.title')}
                </span>
                <span className="text-xs text-muted-foreground">
                  {isTechExpanded ? `▲ ${t('aboutSection.collapse')}` : `▼ ${t('aboutSection.expand')}`}
                </span>
              </button>

              {isTechExpanded && (
                <div className="bg-muted/30 px-6 py-4 rounded-b-lg">
                  <div className="space-y-4 text-muted-foreground text-sm">
                    <p className="leading-relaxed">
                      {t('aboutSection.description')}
                    </p>

                    <div>
                      <h3 className="text-base font-semibold text-foreground mt-4 mb-2">{t('aboutSection.howItWorks.title')}</h3>
                      <p className="leading-relaxed">
                        {t('aboutSection.howItWorks.description')}
                      </p>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-foreground mt-4 mb-2">{t('aboutSection.whyItMatters.title')}</h3>
                      <p className="leading-relaxed">
                        {t('aboutSection.whyItMatters.description')}
                      </p>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-foreground mt-4 mb-2">{t('aboutSection.understandingResults.title')}</h3>
                    <p className="leading-relaxed">
                      {t('aboutSection.understandingResults.description')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

  
        <div className="grid w-full gap-6 mx-auto mb-8 max-w-6xl lg:grid-cols-2">
          <div>
            <Card className="relative w-full p-4 bg-black">
              <canvas
                ref={canvasRef}
                width={1024}
                height={1024}
                className="w-full rounded cursor-grab active:cursor-grabbing"
                style={{ aspectRatio: "1/1", touchAction: "none" }}
              />
              {isRunning && (
                <>
                  <div className="absolute top-2 left-2">
                    <div className="text-[10px] leading-tight space-y-0 text-white/90">
                      <div className="font-mono">FPS: <span className="text-primary font-bold">{fps}</span></div>
                      <div className="font-mono">Frame: <span className="text-primary font-bold">{frameTime}</span>ms</div>
                      <div className="font-mono text-[9px]">Min/Max: {fpsMin}/{fpsMax}</div>
                      <div className="font-mono text-[9px] truncate max-w-[150px] sm:max-w-[200px]" title={env?.adapterName}>GPU: {env?.adapterName || 'Detecting...'}</div>
                    </div>
                  </div>
                  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 px-3 py-1 rounded text-xs text-muted-foreground">
                    {t('controls.dragToRotate')}
                  </div>
                </>
              )}
            </Card>
          </div>

          <div>
            <Card className="w-full p-6">
              <div className="mb-6 space-y-2">
                {!isRunning ? (
                  <Button
                    onClick={() => startBenchmark()}
                    className="w-full cursor-pointer hover:!bg-primary/90 transition-all duration-200"
                    disabled={isLoading || !env}
                  >
                    {hasMounted && isLoading ? t('controls.initializingGraphics') : t('controls.startBenchmark')}
                  </Button>
                ) : (
                  <Button onClick={stopBenchmark} variant="destructive" className="w-full cursor-pointer hover:!bg-destructive/90 transition-all duration-200">{t('controls.stop')}</Button>
                )}

                {/* Loading indicator */}
                {hasMounted && isLoading && (
                  <div className="text-center text-sm text-muted-foreground">
                    {t('controls.settingUpContext', { api: api.toUpperCase() })}
                  </div>
                )}

                {/* Error display */}
                {graphicsError && !isLoading && (
                  <div className="text-center text-sm text-red-500">
                    {graphicsError}
                  </div>
                )}

                {/* Export/Submit buttons */}
                <div className="flex flex-wrap gap-2 w-full">
                  <Button
                    onClick={exportResultsCSV}
                    variant="outline"
                    size="sm"
                    className="flex-1 cursor-pointer hover:!bg-accent hover:!text-accent-foreground transition-all duration-200"
                    disabled={!currentSnapshot}
                    title={t('exportShare.exportToCSV')}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    {t('exportShare.csv')}
                  </Button>
                  <Button
                    onClick={exportResultsJSON}
                    variant="outline"
                    size="sm"
                    className="flex-1 cursor-pointer hover:!bg-accent hover:!text-accent-foreground transition-all duration-200"
                    disabled={!currentSnapshot}
                    title={t('exportShare.exportToJSON')}
                  >
                    <FileJson className="h-4 w-4 mr-1" />
                    {t('exportShare.json')}
                  </Button>
                  <Button
                    onClick={submitToDatabase}
                    variant="default"
                    size="sm"
                    className="flex-1 cursor-pointer hover:!bg-primary/90 transition-all duration-200"
                    disabled={!currentSnapshot || isSubmitting}
                    title={t('exportShare.submitDataTooltip')}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    {isSubmitting ? t('exportShare.submitting') : t('exportShare.submitData')}
                  </Button>
                </div>
              </div>

              <Accordion type="single" collapsible className="mb-6">
                <AccordionItem value="presets" className="border-0">
                  <AccordionTrigger className="text-sm py-3">
                    <div className="flex items-center justify-between w-full pr-4">
                      <span>{t('controls.presets')}</span>
                      <div className="flex items-center gap-2">
                        {/* Device Mode Badge */}
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          deviceType === 'phone'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-green-500/20 text-green-300 border border-green-500/30'
                        }`}>
                          {deviceType === 'phone' ? '📱' : '💻'} {t(`controls.deviceMode.${deviceType}`)}
                        </span>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {t(`presets.${PRESETS[selectedPreset].nameKey}`)}
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    {/* Device-Specific Presets Info */}
                    <div className="mb-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-200 text-xs">
                      <div className="flex items-start gap-2">
                        <span className="text-blue-400 text-sm">ℹ️</span>
                        <div>
                          <p className="font-medium text-blue-100">{t('controls.deviceMode.infoTitle')}</p>
                          <p className="mt-1 text-blue-200/80">{t('controls.deviceMode.infoDescription')}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2">
                      {PRESETS.map((preset, index) => {
                        const isReset = preset.nameKey === 'reset'
                        const isSelected = selectedPreset === index

                        return (
                          <Button
                            key={preset.nameKey}
                            variant={isSelected ? (isReset ? "destructive" : "default") : "outline"}
                            size="sm"
                            onClick={() => applyPreset(preset, index)}
                            className={`text-xs transition-all duration-200 cursor-pointer ${
                              isReset
                                ? isSelected
                                  ? "ring-2 ring-destructive ring-offset-2"
                                  : "border-destructive/50 text-destructive hover:!bg-destructive hover:!text-destructive-foreground"
                                : isSelected
                                  ? "ring-2 ring-primary ring-offset-2"
                                  : "hover:!bg-primary hover:!text-primary-foreground"
                            }`}
                          >
                            {t(`presets.${preset.nameKey}`)}
                          </Button>
                        )
                      })}
                    </div>
                    {/* Fair Competition Warning */}
                    {tierWarning?.show && (
                      <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                        <div className="flex items-start gap-2">
                          <span className="text-amber-400 text-sm">⚠️</span>
                          <div>
                            <p className="font-medium">
                              您的GPU（<span className="font-mono">{tierWarning.gpuTier}</span>级别）不在{tierWarning.presetName}的公平竞争范围内
                            </p>
                            <p className="mt-1 text-amber-300/80">
                              该预设推荐：{tierWarning.recommendedPresets}
                            </p>
                            <p className="mt-1 text-amber-300/60">
                              您的成绩仍会被记录，但不会出现在公平竞争排行榜中。
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <Accordion type="single" collapsible className="mb-6">
                <AccordionItem value="advanced" className="border-0">
                  <AccordionTrigger className="text-sm py-3">{t('controls.advancedSettings')}</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-2">
                      {/* Rendering API Selector */}
                      <div>
                        <label className="text-sm font-medium mb-2 block">{t('controls.renderingApi')}</label>
                        <ApiSelector
                          value={api}
                          onValueChange={(value) => setApi(value as 'webgl2' | 'webgpu')}
                          webGpuSupported={(navigator as any)?.gpu !== undefined}
                          webGl2Supported={true}
                          disabled={isLoading || isRunning}
                        />
                        <p className="text-xs text-muted-foreground mt-1">{t('controls.renderingApiDescription')}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium">{t('controls.kernelIterations', { value: kernelIterations })}</label>
                        <input
                          type="range"
                          min="1"
                          max="20"
                          value={kernelIterations}
                          onChange={(e) => setKernelIterations(parseInt(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">{t('controls.kernelIterationsDescription')}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">{t('controls.stepSize', { value: stepSize.toFixed(4) })}</label>
                        <input
                          type="range"
                          min="0.0003"
                          max="0.01"
                          step="0.0001"
                          value={stepSize}
                          onChange={(e) => setStepSize(parseFloat(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">{t('controls.stepSizeDescription')}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">{t('controls.resolutionScale', { value: resolutionScale.toFixed(2) })}</label>
                        <input
                          type="range"
                          min="0.25"
                          max="2.5"
                          step="0.05"
                          value={resolutionScale}
                          onChange={(e) => setResolutionScale(parseFloat(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">{t('controls.resolutionScaleDescription')}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">{t('controls.maxRaySteps', { value: maxRaySteps })}</label>
                        <input
                          type="range"
                          min="500"
                          max="3000"
                          step="100"
                          value={maxRaySteps}
                          onChange={(e) => setMaxRaySteps(parseInt(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">{t('controls.maxRayStepsDescription')}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">{t('controls.bisectIterations', { value: bisectIterations })}</label>
                        <input
                          type="range"
                          min="4"
                          max="20"
                          step="1"
                          value={bisectIterations}
                          onChange={(e) => setBisectIterations(parseInt(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">{t('controls.bisectIterationsDescription')}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">{t('controls.zoom', { value: zoom.toFixed(2) })}</label>
                        <input
                          type="range"
                          min="0.5"
                          max="3.0"
                          step="0.1"
                          value={zoom}
                          onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <div className="mb-6 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-3">{t('environmentPerformance.title')}</h3>

                {/* Environment Information - Compact */}
                {env && (
                  <div className="mb-4 p-3 bg-background/50 rounded border">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">{t('environmentPerformance.api')}</span>
                        <span className="ml-2 font-mono">{env.api === 'webgpu' ? 'WebGPU' : 'WebGL 2.0'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{t('environmentPerformance.browser')}</span>
                        <span className="ml-2 font-mono">{env.browser || 'Unknown'}</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-muted-foreground">{t('environmentPerformance.gpu')}</span>
                        <span className="ml-2 font-mono break-words overflow-hidden" title={env.adapterName || "Detecting..."}>{env.adapterName || "Detecting..."}</span>
                      </div>
                      {env.backend && (
                        <div>
                          <span className="text-muted-foreground">{t('environmentPerformance.backend')}</span>
                          <span className="ml-2 font-mono">{env.backend}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">{t('environmentPerformance.os')}</span>
                        <span className="ml-2 font-mono">{env.os || 'Unknown'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Performance Stats */}
                <div>
                  <h4 className="font-medium mb-2 text-sm">{t('environmentPerformance.performanceMetrics')}</h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <div>{t('environmentPerformance.fpsAvg')} <span className="font-mono">{fps}</span></div>
                    <div>{t('environmentPerformance.frameMs')} <span className="font-mono">{frameTime}</span></div>
                    <div>{t('environmentPerformance.fpsMin')} <span className="font-mono">{fpsMin}</span></div>
                    <div>{t('environmentPerformance.fpsMax')} <span className="font-mono">{fpsMax}</span></div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex gap-2 flex-shrink-0 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => shareToSocial('facebook')}
                    className="flex-1 sm:flex-none cursor-pointer hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-105 transition-all duration-200"
                    title={t('exportShare.shareOnFacebook')}
                  >
                    <Facebook className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">{t('exportShare.facebook')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => shareToSocial('twitter')}
                    className="flex-1 sm:flex-none cursor-pointer hover:bg-black hover:text-white hover:border-black hover:scale-105 transition-all duration-200"
                    title={t('exportShare.shareOnX')}
                  >
                    <svg className="h-4 w-4 sm:mr-1" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    <span className="hidden sm:inline">X</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => shareToSocial('instagram')}
                    className="flex-1 sm:flex-none cursor-pointer hover:scale-105 transition-all duration-200"
                    title={t('exportShare.copyLinkForInstagram')}
                  >
                    <Instagram className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">{t('exportShare.instagram')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => shareToSocial('tiktok')}
                    className="flex-1 sm:flex-none cursor-pointer hover:bg-black hover:text-white hover:border-black hover:scale-105 transition-all duration-200"
                    title={t('exportShare.copyLinkForTikTok')}
                  >
                    <Share2 className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">{t('exportShare.tiktok')}</span>
                  </Button>
                </div>
              </div>

            </Card>
          </div>
        </div>

        <div className="grid w-full md:grid-cols-2 gap-6 mb-8 mx-auto max-w-6xl">
          <Card className="w-full p-6">
            <h2 className="text-2xl font-semibold mb-4">{t('howToUseSection.title')}</h2>
            <ul className="space-y-3 text-sm">
              {t.raw('howToUseSection.steps').map((step: string, index: number) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <Link href="/how-to-use" className="mt-4 inline-block" title={t('howToUseSection.viewFullTutorial')}>
              <Button variant="outline" size="sm">{t('howToUseSection.viewFullTutorial')}</Button>
            </Link>
          </Card>

          {/* BM Explanation Sections */}
          <Card className="p-6">
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="what-is-bm" className="border border-border/50 rounded-lg px-4">
                <AccordionTrigger className="text-sm font-semibold py-3 hover:no-underline">
                  {t('accordionItems.whatIsBM.trigger')}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground pb-4">
                  {t('accordionItems.whatIsBM.content')}
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="how-it-works" className="border border-border/50 rounded-lg px-4">
                <AccordionTrigger className="text-sm font-semibold py-3 hover:no-underline">
                  {t('accordionItems.howItWorks.trigger')}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground pb-4">
                  {t('accordionItems.howItWorks.content')}
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="gpu-vs-cpu" className="border border-border/50 rounded-lg px-4">
                <AccordionTrigger className="text-sm font-semibold py-3 hover:no-underline">
                  {t('accordionItems.gpuVsCpu.trigger')}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground pb-4">
                  {t('accordionItems.gpuVsCpu.content')}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>

        </div>

        {/* Results and How It Works - Side by side on desktop */}
        <div className="grid md:grid-cols-2 gap-6 mb-8 max-w-6xl mx-auto">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-4">{t('howBenchmarkWorks.title')}</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t('howBenchmarkWorks.description')}
            </p>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-semibold mb-2">{t('howBenchmarkWorks.kernelIterations.title')}</h3>
                <p className="text-muted-foreground">{t('howBenchmarkWorks.kernelIterations.description')}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">{t('howBenchmarkWorks.stepSize.title')}</h3>
                <p className="text-muted-foreground">{t('howBenchmarkWorks.stepSize.description')}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">{t('howBenchmarkWorks.resolutionScale.title')}</h3>
                <p className="text-muted-foreground">{t('howBenchmarkWorks.resolutionScale.description')}</p>
              </div>
            </div>
          </Card>

          <Card className="w-full p-6">
            <h2 className="text-2xl font-semibold mb-4">{t('understandingResults.title')}</h2>
            <div className="space-y-3 text-sm">
              <div>
                <h3 className="font-semibold text-primary">{t('understandingResults.fpsAvg.title')}</h3>
                <p className="text-muted-foreground">{t('understandingResults.fpsAvg.description')}</p>
              </div>
              <div>
                <h3 className="font-semibold text-primary">{t('understandingResults.frameTime.title')}</h3>
                <p className="text-muted-foreground">{t('understandingResults.frameTime.description')}</p>
              </div>
              <div>
                <h3 className="font-semibold text-primary">{t('understandingResults.fpsMinMax.title')}</h3>
                <p className="text-muted-foreground">{t('understandingResults.fpsMinMax.description')}</p>
              </div>
            </div>
            <Link href="/devices" className="mt-4 inline-block" title={t('understandingResults.compareResults')}>
              <Button variant="outline" size="sm">{t('understandingResults.compareResults')}</Button>
            </Link>

            {/* Sustained Benchmark Promotion - Always Visible */}
            <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border/50">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2 text-primary">{t('sustainedBenchmark.title')}</h3>
                <p className="text-sm text-muted-foreground mb-4">{t('sustainedBenchmark.description')}</p>
                <a
                  href="https://volumeshader-bm.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md transition-colors text-sm font-medium"
                >
                  {t('sustainedBenchmark.cta')}
                  <svg className="w-4 h-4 ml-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 012-2h-2a2 2 0 01-2z" />
                    <path d="m2 13 5.414v-1.172a2 2 0 01-2h2a2 2 0 01 2z" />
                    <path d="m13 13-5.414 1.172a2 2 0 01 2v2a2 2 0 01 2z" />
                  </svg>
                </a>
              </div>
            </div>
          </Card>
        </div>

        {/* Ad Banner after Results section */}
        <GpuTestResultAdBanner />

        <Card className="w-full p-6 mb-8 mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold mb-4">{t('dataCollection.title')}</h2>
          <div className="space-y-4 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">{t('dataCollection.intro')}</strong>
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">{t('dataCollection.dataWeCollect.title')}</h3>
                <ul className="space-y-1 text-xs">
                  {t.raw('dataCollection.dataWeCollect.items').map((item: string, index: number) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">{t('dataCollection.dataWeDontCollect.title')}</h3>
                <ul className="space-y-1 text-xs">
                  {t.raw('dataCollection.dataWeDontCollect.items').map((item: string, index: number) => (
                    <li key={index}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-xs border-l-2 border-primary pl-4 italic">
              {t('dataCollection.note')}
            </p>
          </div>
        </Card>

          <Card className="w-full p-6 mx-auto max-w-6xl">
            <h2 className="text-2xl font-semibold mb-4">{t('importantNotes.title')}</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {t.raw('importantNotes.items').map((item: string, index: number) => (
                <li key={index}>• {item}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <Footer />
    </>
  )
}
