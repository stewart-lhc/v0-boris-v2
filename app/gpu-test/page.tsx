"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { EzoicAd } from "@/components/ezoic-ad"
import { Facebook, Twitter, Instagram, Share2 } from "lucide-react"
import Link from "next/link"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

type PresetConfig = {
  name: string
  kernelIterations: number
  stepSize: number
  resolutionScale: number
}

const PRESETS: PresetConfig[] = [
  { name: "Ultra Low", kernelIterations: 2, stepSize: 0.008, resolutionScale: 0.25 },
  { name: "Low", kernelIterations: 4, stepSize: 0.004, resolutionScale: 0.75 },
  { name: "Balanced", kernelIterations: 5, stepSize: 0.002, resolutionScale: 0.95 },
  { name: "High", kernelIterations: 7, stepSize: 0.001, resolutionScale: 1.3 },
  { name: "Very High", kernelIterations: 10, stepSize: 0.0008, resolutionScale: 1.6 },
  { name: "Reset", kernelIterations: 5, stepSize: 0.002, resolutionScale: 0.95 },
]

export default function GPUBenchmarkPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [fps, setFps] = useState(0)
  const [frameTime, setFrameTime] = useState(0)
  const [fpsMin, setFpsMin] = useState(0)
  const [fpsMax, setFpsMax] = useState(0)
  const [gpuInfo, setGpuInfo] = useState("")
  const [kernelIterations, setKernelIterations] = useState(2)
  const [stepSize, setStepSize] = useState(0.008)
  const [resolutionScale, setResolutionScale] = useState(0.25)
  const [zoom, setZoom] = useState(1.6)
  const [glReady, setGlReady] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState(0)
  
  const zoomRef = useRef(1.6)

  const glRef = useRef<WebGLRenderingContext | null>(null)
  const shaderProgramRef = useRef<WebGLProgram | null>(null)
  const animationIdRef = useRef<number>(0)
  const ang1Ref = useRef(2.8)
  const ang2Ref = useRef(0.4)
  const frameTimesRef = useRef<number[]>([])
  const lastFrameTimeRef = useRef(performance.now())
  const mouseDownRef = useRef(false)
  const lastMouseXRef = useRef(0)
  const lastMouseYRef = useRef(0)
  const touchStartDistRef = useRef(0)

  useEffect(() => {
    console.log("Initializing WebGL...")
    if (!canvasRef.current) {
      console.error("Canvas ref not available")
      return
    }

    const canvas = canvasRef.current
    glRef.current = canvas.getContext("webgl")

    if (!glRef.current) {
      alert("WebGL not supported")
      console.error("WebGL not supported")
      return
    }

    console.log("WebGL context created successfully")
    const debugInfo = glRef.current.getExtension("WEBGL_debug_renderer_info")
    if (debugInfo) {
      const renderer = glRef.current.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
      console.log("GPU:", renderer)
      setGpuInfo(renderer)
    }
    
    setGlReady(true)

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
      e.preventDefault()
      if (e.touches.length === 1 && mouseDownRef.current) {
        const deltaX = e.touches[0].clientX - lastMouseXRef.current
        const deltaY = e.touches[0].clientY - lastMouseYRef.current
        ang1Ref.current += deltaX * 0.01
        ang2Ref.current += deltaY * 0.01
        ang2Ref.current = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, ang2Ref.current))
        lastMouseXRef.current = e.touches[0].clientX
        lastMouseYRef.current = e.touches[0].clientY
      } else if (e.touches.length === 2) {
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

    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('wheel', handleWheel)
    canvas.addEventListener('touchstart', handleTouchStart)
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    canvas.addEventListener('touchend', handleTouchEnd)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
      }
      canvas.removeEventListener('mousedown', handleMouseDown)
      canvas.removeEventListener('mouseup', handleMouseUp)
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('wheel', handleWheel)
      canvas.removeEventListener('touchstart', handleTouchStart)
      canvas.removeEventListener('touchmove', handleTouchMove)
      canvas.removeEventListener('touchend', handleTouchEnd)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])
  
  useEffect(() => {
    // Render single static frame on WebGL ready (no animation)
    if (glReady && !isRunning) {
      setTimeout(() => {
        console.log("Rendering initial static frame...")
        renderSingleFrame()
      }, 100)
    }
  }, [glReady])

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
        
        for (int k = 2; k < 1002; k++) {
          ver = origin + dir * (step * len * float(k));
          float v = kernal(ver);
          
          if (v > 0.0 && v1 < 0.0) {
            r1 = step * len * float(k - 1);
            r2 = step * len * float(k);
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);
            
            for (int l = 0; l < 8; l++) {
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
    setKernelIterations(preset.kernelIterations)
    setStepSize(preset.stepSize)
    setResolutionScale(preset.resolutionScale)
    setSelectedPreset(index)
    if (needsRestart) {
      setTimeout(() => {
        startBenchmark({
          iterations: preset.kernelIterations,
          step: preset.stepSize,
          resolution: preset.resolutionScale
        })
      }, 100)
    }
  }
  
  const handleZoomChange = (value: number) => {
    setZoom(value)
    zoomRef.current = value
  }

  const startBenchmark = (config?: { iterations?: number; step?: number; resolution?: number }) => {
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
        
        for (int k = 2; k < 1002; k++) {
          ver = origin + dir * (step * len * float(k));
          float v = kernal(ver);
          
          if (v > 0.0 && v1 < 0.0) {
            r1 = step * len * float(k - 1);
            r2 = step * len * float(k);
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);
            
            for (int l = 0; l < 8; l++) {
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

    const rightLoc = gl.getUniformLocation(shaderProgramRef.current, "right")
    const forwardLoc = gl.getUniformLocation(shaderProgramRef.current, "forward")
    const upLoc = gl.getUniformLocation(shaderProgramRef.current, "up")
    const originLoc = gl.getUniformLocation(shaderProgramRef.current, "origin")
    const aspectXLoc = gl.getUniformLocation(shaderProgramRef.current, "aspectX")
    const aspectYLoc = gl.getUniformLocation(shaderProgramRef.current, "aspectY")
    const lenLoc = gl.getUniformLocation(shaderProgramRef.current, "len")

    frameTimesRef.current = []
    lastFrameTimeRef.current = performance.now()

    const render = () => {
      if (!glRef.current || !shaderProgramRef.current) return

      const currentTime = performance.now()
      const deltaTime = currentTime - lastFrameTimeRef.current
      lastFrameTimeRef.current = currentTime

      frameTimesRef.current.push(deltaTime)
      if (frameTimesRef.current.length > 60) {
        frameTimesRef.current.shift()
      }

      if (frameTimesRef.current.length > 10) {
        const avgFrameTime = frameTimesRef.current.reduce((a, b) => a + b, 0) / frameTimesRef.current.length
        const currentFps = 1000 / avgFrameTime
        const minFps = 1000 / Math.max(...frameTimesRef.current)
        const maxFps = 1000 / Math.min(...frameTimesRef.current)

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
      glRef.current.uniform1f(aspectXLoc, 1.0)
      glRef.current.uniform1f(aspectYLoc, 1.0)
      glRef.current.uniform1f(lenLoc, len)
      glRef.current.uniform3f(originLoc, len * Math.cos(ang1Ref.current) * Math.cos(ang2Ref.current) + cenx, len * Math.sin(ang2Ref.current) + ceny, len * Math.sin(ang1Ref.current) * Math.cos(ang2Ref.current) + cenz)
      glRef.current.uniform3f(rightLoc, Math.sin(ang1Ref.current), 0, -Math.cos(ang1Ref.current))
      glRef.current.uniform3f(upLoc, -Math.sin(ang2Ref.current) * Math.cos(ang1Ref.current), Math.cos(ang2Ref.current), -Math.sin(ang2Ref.current) * Math.sin(ang1Ref.current))
      glRef.current.uniform3f(forwardLoc, -Math.cos(ang1Ref.current) * Math.cos(ang2Ref.current), -Math.sin(ang2Ref.current), -Math.sin(ang1Ref.current) * Math.cos(ang2Ref.current))

      glRef.current.drawArrays(glRef.current.TRIANGLES, 0, 6)

      animationIdRef.current = requestAnimationFrame(render)
    }

    setIsRunning(true)
    console.log("Starting render loop...")
    render()
  }

  const stopBenchmark = () => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current)
    }
    setIsRunning(false)
  }

  const exportResults = () => {
    const data = `FPS avg,Frame ms,FPS min,FPS max,GPU,Kernel Iterations,Step Size,Resolution Scale,Zoom\n${fps},${frameTime},${fpsMin},${fpsMax},"${gpuInfo}",${kernelIterations},${stepSize},${resolutionScale},${zoom}`
    const blob = new Blob([data], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "gpu-benchmark-results.csv"
    a.click()
  }

  const shareToSocial = (platform: string) => {
    const url = window.location.href
    const text = `Check out my GPU benchmark: ${fps} FPS on ${gpuInfo || "my GPU"}! 🚀`
    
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
      alert('链接已复制到剪贴板！')
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-background text-foreground">
        <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-2">Volume Shader GPU Benchmark</h1>
          <div className="max-w-4xl mx-auto">
            <p className="text-sm text-muted-foreground mb-3">
              Welcome to Volume Shader BM (Benchmark) - a browser-based GPU performance testing tool that measures your graphics card capabilities through real-time 3D volumetric rendering.
            </p>
            <Accordion type="single" collapsible className="bg-muted/50 rounded-lg border border-border">
              <AccordionItem value="item-1" className="px-3">
                <AccordionTrigger className="text-xs font-semibold py-3">What is "BM"?</AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground">
                  BM stands for "benchmark" - a standardized test that evaluates your GPU's rendering performance. This volume shader benchmark runs exclusively on your GPU (not CPU), using WebGL fragment shaders to render complex Mandelbulb fractals through ray marching algorithms.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="px-3">
                <AccordionTrigger className="text-xs font-semibold py-3">How it works</AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground">
                  Each pixel on your screen traces a ray through 3D space, evaluating mathematical functions to detect surface intersections. This GPU-intensive process stress-tests your graphics card's parallel processing capabilities, providing real-time FPS metrics and frame time measurements.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="px-3 border-b-0">
                <AccordionTrigger className="text-xs font-semibold py-3">GPU vs CPU rendering</AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground">
                  Unlike CPU rendering which uses sequential processing, GPU rendering leverages thousands of parallel cores to compute pixels simultaneously. This makes GPUs 10-100x faster for shader-based workloads like volume rendering, which is why modern graphics applications rely on GPU acceleration for real-time performance.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8 max-w-6xl mx-auto">
          <div>
            <Card className="p-4 bg-black relative">
              <canvas
                ref={canvasRef}
                width={1024}
                height={1024}
                className="w-full rounded cursor-grab active:cursor-grabbing"
                style={{ aspectRatio: "1/1" }}
              />
              {isRunning && (
                <>
                  <div className="absolute top-2 left-2">
                    <div className="text-[10px] leading-tight space-y-0 text-white/90">
                      <div className="font-mono">FPS: <span className="text-primary font-bold">{fps}</span></div>
                      <div className="font-mono">Frame: <span className="text-primary font-bold">{frameTime}</span>ms</div>
                      <div className="font-mono text-[9px]">Min/Max: {fpsMin}/{fpsMax}</div>
                      <div className="font-mono text-[9px] truncate max-w-[200px]" title={gpuInfo}>GPU: {gpuInfo}</div>
                    </div>
                  </div>
                  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 px-3 py-1 rounded text-xs text-muted-foreground">
                    Drag to rotate • Scroll to zoom
                  </div>
                </>
              )}
            </Card>
          </div>

          <div>
            <Card className="p-6">
              <div className="mb-6 space-y-2">
                {!isRunning ? (
                  <Button onClick={() => startBenchmark()} className="w-full cursor-pointer hover:!bg-primary/90 transition-all duration-200">Start Benchmark</Button>
                ) : (
                  <Button onClick={stopBenchmark} variant="destructive" className="w-full cursor-pointer hover:!bg-destructive/90 transition-all duration-200">Stop</Button>
                )}
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-medium mb-3">Presets</h3>
                <div className="grid grid-cols-3 gap-2">
                  {PRESETS.map((preset, index) => {
                    const isReset = preset.name === "Reset"
                    const isSelected = selectedPreset === index
                    
                    return (
                      <Button
                        key={preset.name}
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
                        {preset.name}
                      </Button>
                    )
                  })}
                </div>
              </div>

              <Accordion type="single" collapsible className="mb-6">
                <AccordionItem value="advanced" className="border-0">
                  <AccordionTrigger className="text-sm py-3">Advanced Settings</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 pt-2">
                      <div>
                        <label className="text-sm font-medium">Kernel Iterations: {kernelIterations}</label>
                        <input
                          type="range"
                          min="1"
                          max="15"
                          value={kernelIterations}
                          onChange={(e) => setKernelIterations(parseInt(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Higher = more detail but lower FPS</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Step Size: {stepSize.toFixed(4)}</label>
                        <input
                          type="range"
                          min="0.0005"
                          max="0.01"
                          step="0.0005"
                          value={stepSize}
                          onChange={(e) => setStepSize(parseFloat(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Lower = more accurate but slower</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Resolution Scale: {resolutionScale.toFixed(2)}x</label>
                        <input
                          type="range"
                          min="0.25"
                          max="2.0"
                          step="0.05"
                          value={resolutionScale}
                          onChange={(e) => setResolutionScale(parseFloat(e.target.value))}
                          className="w-full cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                        />
                        <p className="text-xs text-muted-foreground mt-1">Higher = sharper but heavier</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Zoom: {zoom.toFixed(2)}x</label>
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
                <h3 className="font-semibold mb-2">GPU Stats</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <div>FPS (avg): <span className="font-mono">{fps}</span></div>
                  <div>Frame (ms): <span className="font-mono">{frameTime}</span></div>
                  <div>FPS min: <span className="font-mono">{fpsMin}</span></div>
                  <div>FPS max: <span className="font-mono">{fpsMax}</span></div>
                  <div className="col-span-2 pt-2 border-t border-border">
                    <div className="text-xs break-all">GPU: {gpuInfo || "Detecting..."}</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 items-center">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => shareToSocial('facebook')}
                    className="cursor-pointer hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-110 transition-all duration-200"
                    title="Share on Facebook"
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => shareToSocial('twitter')}
                    className="cursor-pointer hover:bg-black hover:text-white hover:border-black hover:scale-110 transition-all duration-200"
                    title="Share on X"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => shareToSocial('instagram')}
                    className="cursor-pointer hover:scale-110 transition-all duration-200"
                    title="Copy link for Instagram"
                  >
                    <Instagram className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => shareToSocial('tiktok')}
                    className="cursor-pointer hover:bg-black hover:text-white hover:border-black hover:scale-110 transition-all duration-200"
                    title="Copy link for TikTok"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
                <Button onClick={exportResults} variant="outline" className="ml-auto cursor-pointer hover:!bg-accent hover:!text-accent-foreground transition-all duration-200" disabled={!isRunning && fps === 0}>
                  Export
                </Button>
              </div>

            </Card>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8 max-w-6xl mx-auto">
          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-4">How to Use</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Select a preset (start with Ultra Low on modest devices)</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Adjust Iterations, Step Size, and Resolution to target steady frame time</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>View GPU stats in the canvas overlay or the Controls panel</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Export results to CSV for comparison</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Close other applications for accurate results</span>
              </li>
            </ul>
            <Link href="/how-to-use" className="mt-4 inline-block" title="View Full Tutorial">
              <Button variant="outline" size="sm">View Full Tutorial →</Button>
            </Link>
          </Card>

          <Card className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Understanding Your Results</h2>
            <div className="space-y-3 text-sm">
              <div>
                <h3 className="font-semibold text-primary">FPS (Average)</h3>
                <p className="text-muted-foreground">Higher is better. Average frames per second.</p>
              </div>
              <div>
                <h3 className="font-semibold text-primary">Frame Time (ms)</h3>
                <p className="text-muted-foreground">Lower is better. Time to render each frame.</p>
              </div>
              <div>
                <h3 className="font-semibold text-primary">FPS Min/Max</h3>
                <p className="text-muted-foreground">Stability indicator. Closer together = steadier performance.</p>
              </div>
            </div>
            <Link href="/devices" className="mt-4 inline-block" title="Compare GPU Results">
              <Button variant="outline" size="sm">Compare GPU Results →</Button>
            </Link>
          </Card>
        </div>

        <Card className="p-6 mb-8 max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">How the Volume Shader Benchmark Works</h2>
          <p className="text-sm text-muted-foreground mb-4">
            This benchmark ray-marches a Mandelbulb fractal in a WebGL fragment shader. Each pixel traces a ray through 3D space
            and evaluates the fractal kernel to detect surface intersections. The camera continuously orbits to provide a consistent
            workload.
          </p>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <h3 className="font-semibold mb-2">Kernel Iterations</h3>
              <p className="text-muted-foreground">Controls fractal detail. Higher = more detail but slower.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Step Size</h3>
              <p className="text-muted-foreground">Sampling stride along the ray. Higher = faster but coarser.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Resolution Scale</h3>
              <p className="text-muted-foreground">Renders at scaled resolution. Higher = sharper but heavier.</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Important Notes</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Close other applications for accurate results</li>
            <li>• Ensure your GPU drivers are up to date</li>
            <li>• The test may cause your GPU to heat up</li>
            <li>• Results may vary based on system configuration</li>
            <li>• Use the same preset across devices for fair comparison</li>
          </ul>
        </Card>
        </div>
      </div>

      {/* Ad 103 - before footer */}
      <EzoicAd placementId={103} />

      <Footer />
    </>
  )
}