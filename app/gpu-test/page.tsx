"use client"

import { useEffect, useRef } from "react"

export default function GPUTestPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const configRef = useRef<HTMLDivElement>(null)
  const kernelRef = useRef<HTMLTextAreaElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  let cx: number, cy: number
  let glposition: WebGLUniformLocation | null
  let glright: WebGLUniformLocation | null
  let glforward: WebGLUniformLocation | null
  let glup: WebGLUniformLocation | null
  let glorigin: WebGLUniformLocation | null
  let glx: WebGLUniformLocation | null
  let gly: WebGLUniformLocation | null
  let gllen: WebGLUniformLocation | null
  let canvas: HTMLCanvasElement
  let gl: WebGLRenderingContext
  let date = new Date()
  let md = 0,
    mx: number,
    my: number
  let t2: number,
    t1 = date.getTime()
  const mx1 = 0,
    my1 = 0,
    lasttimen = 0
  let ml = 0,
    mr = 0,
    mm = 0
  let len = 1.6
  let ang1 = 2.8
  let ang2 = 0.4
  let cenx = 0.0
  let ceny = 0.0
  let cenz = 0.0
  let KERNEL = `float kernal(vec3 ver){
   vec3 a;
float b,c,d,e;
   a=ver;
   for(int i=0;i<5;i++){
       b=length(a);
       c=atan(a.y,a.x)*8.0;
       e=1.0/b;
       d=acos(a.z/b)*8.0;
       b=pow(b,8.0);
       a=vec3(b*sin(d)*cos(c),b*sin(d)*sin(c),b*cos(d))+ver;
       if(b>6.0){
           break;
       }
   }
   return 4.0-a.x*a.x-a.y*a.y-a.z*a.z;
}`
  let vertshader: WebGLShader
  let fragshader: WebGLShader
  let shaderProgram: WebGLProgram
  let animationId: number

  useEffect(() => {
    console.log("[v0] GPU Test page loaded, initializing WebGL...")

    let gl: WebGLRenderingContext | null = null
    let shaderProgram: WebGLProgram | null = null
    let glposition: WebGLUniformLocation | null = null
    let glright: WebGLUniformLocation | null = null
    let glforward: WebGLUniformLocation | null = null
    let glup: WebGLUniformLocation | null = null
    let glorigin: WebGLUniformLocation | null = null
    let glx: WebGLUniformLocation | null = null
    let gly: WebGLUniformLocation | null = null
    let gllen: WebGLUniformLocation | null = null

    function ontimer() {
      ang1 += 0.01
      draw()
      animationId = window.requestAnimationFrame(ontimer)
    }

    function draw() {
      if (!gl || !shaderProgram) return

      date = new Date()
      t2 = date.getTime()
      t1 = t2

      gl.uniform1f(glx!, (cx * 2.0) / (cx + cy))
      gl.uniform1f(gly!, (cy * 2.0) / (cx + cy))
      gl.uniform1f(gllen!, len)
      gl.uniform3f(
        glorigin!,
        len * Math.cos(ang1) * Math.cos(ang2) + cenx,
        len * Math.sin(ang2) + ceny,
        len * Math.sin(ang1) * Math.cos(ang2) + cenz,
      )
      gl.uniform3f(glright!, Math.sin(ang1), 0, -Math.cos(ang1))
      gl.uniform3f(glup!, -Math.sin(ang2) * Math.cos(ang1), Math.cos(ang2), -Math.sin(ang2) * Math.sin(ang1))
      gl.uniform3f(glforward!, -Math.cos(ang1) * Math.cos(ang2), -Math.sin(ang2), -Math.sin(ang1) * Math.cos(ang2))
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      gl.finish()
    }

    function handleResize() {
      cx = window.innerWidth
      cy = window.innerHeight
      if (cx > cy) {
        cx = cy
      } else {
        cy = cx
      }
      if (canvas) {
        canvas.width = 1024
        canvas.height = 1024
        canvas.style.width = `${cx}px`
        canvas.style.height = `${cy}px`
        if (gl) {
          gl.viewport(0, 0, 1024, 1024)
        }
      }
    }

    function initWebGL() {
      console.log("[v0] Initializing WebGL...")

      alert("trigonometric and inverse trigonometric functions test.\ncreated by cznull@bilibili")

      canvas = canvasRef.current!
      if (!canvas) {
        console.error("[v0] Canvas not found!")
        return
      }

      gl = canvas.getContext("webgl")
      if (!gl) {
        console.error("[v0] WebGL not supported!")
        return
      }

      console.log("[v0] WebGL context created successfully")

      const positions = [-1.0, -1.0, 0.0, 1.0, -1.0, 0.0, 1.0, 1.0, 0.0, -1.0, -1.0, 0.0, 1.0, 1.0, 0.0, -1.0, 1.0, 0.0]

      const VSHADER_SOURCE = `#version 100 
precision highp float;
attribute vec4 position;
varying vec3 dir, localdir;
uniform vec3 right, forward, up, origin;
uniform float x,y;
void main() {
   gl_Position = position; 
   dir = forward + right * position.x*x + up * position.y*y;
   localdir.x = position.x*x;
   localdir.y = position.y*y;
   localdir.z = -1.0;
} `

      const FSHADER_SOURCE =
        `#version 100 
#define PI 3.14159265358979324
#define M_L 0.3819660113
#define M_R 0.6180339887
#define MAXR 8
#define SOLVER 8
precision highp float;
float kernal(vec3 ver);
uniform vec3 right, forward, up, origin;
varying vec3 dir, localdir;
uniform float len;
vec3 ver;
int sign;
float v, v1, v2;
float r1, r2, r3, r4, m1, m2, m3, m4;
vec3 n, reflect;
const float step = 0.002;
vec3 color;
void main() {
   color.r=0.0;
   color.g=0.0;
   color.b=0.0;
   sign=0;
   v1 = kernal(origin + dir * (step*len));
   v2 = kernal(origin);
   for (int k = 2; k < 1002; k++) {
      ver = origin + dir * (step*len*float(k));
      v = kernal(ver);
      if (v > 0.0 && v1 < 0.0) {
         r1 = step * len*float(k - 1);
         r2 = step * len*float(k);
         m1 = kernal(origin + dir * r1);
         m2 = kernal(origin + dir * r2);
         for (int l = 0; l < SOLVER; l++) {
            r3 = r1 * 0.5 + r2 * 0.5;
            m3 = kernal(origin + dir * r3);
            if (m3 > 0.0) {
               r2 = r3;
               m2 = m3;
            }
            else {
               r1 = r3;
               m1 = m3;
            }
         }
         if (r3 < 2.0 * len) {
               sign=1;
            break;
         }
      }
      if (v < v1&&v1>v2&&v1 < 0.0 && (v1*2.0 > v || v1 * 2.0 > v2)) {
         r1 = step * len*float(k - 2);
         r2 = step * len*(float(k) - 2.0 + 2.0*M_L);
         r3 = step * len*(float(k) - 2.0 + 2.0*M_R);
         r4 = step * len*float(k);
         m2 = kernal(origin + dir * r2);
         m3 = kernal(origin + dir * r3);
         for (int l = 0; l < MAXR; l++) {
            if (m2 > m3) {
               r4 = r3;
               r3 = r2;
               r2 = r4 * M_L + r1 * M_R;
               m3 = m2;
               m2 = kernal(origin + dir * r2);
            }
            else {
               r1 = r2;
               r2 = r3;
               r3 = r4 * M_R + r1 * M_L;
               m2 = m3;
               m3 = kernal(origin + dir * r3);
            }
         }
         if (m2 > 0.0) {
            r1 = step * len*float(k - 2);
            r2 = r2;
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);
            for (int l = 0; l < SOLVER; l++) {
               r3 = r1 * 0.5 + r2 * 0.5;
               m3 = kernal(origin + dir * r3);
               if (m3 > 0.0) {
                  r2 = r3;
                  m2 = m3;
               }
               else {
                  r1 = r3;
                  m1 = m3;
               }
            }
            if (r3 < 2.0 * len&&r3> step*len) {
                   sign=1;
               break;
            }
         }
         else if (m3 > 0.0) {
            r1 = step * len*float(k - 2);
            r2 = r3;
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);
            for (int l = 0; l < SOLVER; l++) {
               r3 = r1 * 0.5 + r2 * 0.5;
               m3 = kernal(origin + dir * r3);
               if (m3 > 0.0) {
                  r2 = r3;
                  m2 = m3;
               }
               else {
                  r1 = r3;
                  m1 = m3;
               }
            }
            if (r3 < 2.0 * len&&r3> step*len) {
                   sign=1;
               break;
            }
         }
      }
      v2 = v1;
      v1 = v;
   }
   if (sign==1) {
      ver = origin + dir*r3 ;
       r1=ver.x*ver.x+ver.y*ver.y+ver.z*ver.z;
      n.x = kernal(ver - right * (r3*0.00025)) - kernal(ver + right * (r3*0.00025));
      n.y = kernal(ver - up * (r3*0.00025)) - kernal(ver + up * (r3*0.00025));
      n.z = kernal(ver + forward * (r3*0.00025)) - kernal(ver - forward * (r3*0.00025));
      r3 = n.x*n.x+n.y*n.y+n.z*n.z;
      n = n * (1.0 / sqrt(r3));
      ver = localdir;
      r3 = ver.x*ver.x+ver.y*ver.y+ver.z*ver.z;
      ver = ver * (1.0 / sqrt(r3));
      reflect = n * (-2.0*dot(ver, n)) + ver;
      r3 = reflect.x*0.276+reflect.y*0.920+reflect.z*0.276;
      r4 = n.x*0.276+n.y*0.920+n.z*0.276;
      r3 = max(0.0,r3);
      r3 = r3 * r3*r3*r3;
      r3 = r3 * 0.45 + r4 * 0.25 + 0.3;
      n.x = sin(r1*10.0)*0.5+0.5;
      n.y = sin(r1*10.0+2.05)*0.5+0.5;
      n.z = sin(r1*10.0-2.05)*0.5+0.5;
      color = n*r3;
   }
   gl_FragColor = vec4(color.x, color.y, color.z, 1.0);
}` + KERNEL

      const vertshader = gl.createShader(gl.VERTEX_SHADER)!
      const fragshader = gl.createShader(gl.FRAGMENT_SHADER)!
      shaderProgram = gl.createProgram()!

      gl.shaderSource(vertshader, VSHADER_SOURCE)
      gl.compileShader(vertshader)
      const infov = gl.getShaderInfoLog(vertshader)

      gl.shaderSource(fragshader, FSHADER_SOURCE + KERNEL)
      gl.compileShader(fragshader)
      const infof = gl.getShaderInfoLog(fragshader)

      gl.attachShader(shaderProgram, vertshader)
      gl.attachShader(shaderProgram, fragshader)
      gl.linkProgram(shaderProgram)

      if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(shaderProgram)
        throw new Error("Could not compile WebGL program. \n\n" + infov + infof + info)
      }

      console.log("[v0] Shaders compiled and linked successfully")

      glposition = gl.getAttribLocation(shaderProgram, "position")
      glright = gl.getUniformLocation(shaderProgram, "right")
      glforward = gl.getUniformLocation(shaderProgram, "forward")
      glup = gl.getUniformLocation(shaderProgram, "up")
      glorigin = gl.getUniformLocation(shaderProgram, "origin")
      glx = gl.getUniformLocation(shaderProgram, "x")
      gly = gl.getUniformLocation(shaderProgram, "y")
      gllen = gl.getUniformLocation(shaderProgram, "len")

      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW)
      gl.vertexAttribPointer(glposition, 3, gl.FLOAT, false, 0, 0)
      gl.enableVertexAttribArray(glposition)

      if (kernelRef.current) {
        kernelRef.current.value = KERNEL
      }

      console.log("[v0] WebGL initialization complete, starting render loop")
      handleResize()
      draw()
      animationId = window.requestAnimationFrame(ontimer)
    }

    const handleMouseDown = (ev: MouseEvent) => {
      if (ev.button === 0) {
        ml = 1
        mm = 0
      }
      if (ev.button === 2) {
        mr = 1
        mm = 0
      }
      mx = ev.clientX
      my = ev.clientY
    }

    const handleMouseUp = (ev: MouseEvent) => {
      if (ev.button === 0) {
        ml = 0
      }
      if (ev.button === 2) {
        mr = 0
      }
    }

    const handleMouseMove = (ev: MouseEvent) => {
      if (ml === 1) {
        ang1 += (ev.clientX - mx) * 0.002
        ang2 += (ev.clientY - my) * 0.002
        if (ev.clientX !== mx || ev.clientY !== my) {
          mm = 1
        }
      }
      if (mr === 1) {
        const l = (len * 4.0) / (cx + cy)
        cenx += l * (-(ev.clientX - mx) * Math.sin(ang1) - (ev.clientY - my) * Math.sin(ang2) * Math.cos(ang1))
        ceny += l * ((ev.clientY - my) * Math.cos(ang2))
        cenz += l * ((ev.clientX - mx) * Math.cos(ang1) - (ev.clientY - my) * Math.sin(ang2) * Math.sin(ang1))
        if (ev.clientX !== mx || ev.clientY !== my) {
          mm = 1
        }
      }
      mx = ev.clientX
      my = ev.clientY
    }

    const handleWheel = (ev: WheelEvent) => {
      ev.preventDefault()
      len *= Math.exp(-0.001 * ev.deltaY)
    }

    const handleContextMenu = (ev: MouseEvent) => {
      if (mm === 1) {
        ev.preventDefault()
      }
    }

    const handleConfigToggle = () => {
      if (btnRef.current && configRef.current) {
        const isConfig = btnRef.current.innerText === "CONFIG"
        btnRef.current.innerText = isConfig ? "HIDE" : "CONFIG"
        configRef.current.style.display = isConfig ? "block" : "none"
      }
    }

    const handleApply = () => {
      if (!kernelRef.current) return

      KERNEL = kernelRef.current.value
      const fragshader = gl.createShader(gl.FRAGMENT_SHADER)!
      gl.shaderSource(
        fragshader,
        `#version 100 
#define PI 3.14159265358979324
#define M_L 0.3819660113
#define M_R 0.6180339887
#define MAXR 8
#define SOLVER 8
precision highp float;
float kernal(vec3 ver);
uniform vec3 right, forward, up, origin;
varying vec3 dir, localdir;
uniform float len;
vec3 ver;
int sign;
float v, v1, v2;
float r1, r2, r3, r4, m1, m2, m3, m4;
vec3 n, reflect;
const float step = 0.002;
vec3 color;
void main() {
   color.r=0.0;
   color.g=0.0;
   color.b=0.0;
   sign=0;
   v1 = kernal(origin + dir * (step*len));
   v2 = kernal(origin);
   for (int k = 2; k < 1002; k++) {
      ver = origin + dir * (step*len*float(k));
      v = kernal(ver);
      if (v > 0.0 && v1 < 0.0) {
         r1 = step * len*float(k - 1);
         r2 = step * len*float(k);
         m1 = kernal(origin + dir * r1);
         m2 = kernal(origin + dir * r2);
         for (int l = 0; l < SOLVER; l++) {
            r3 = r1 * 0.5 + r2 * 0.5;
            m3 = kernal(origin + dir * r3);
            if (m3 > 0.0) {
               r2 = r3;
               m2 = m3;
            }
            else {
               r1 = r3;
               m1 = m3;
            }
         }
         if (r3 < 2.0 * len) {
               sign=1;
            break;
         }
      }
      if (v < v1&&v1>v2&&v1 < 0.0 && (v1*2.0 > v || v1 * 2.0 > v2)) {
         r1 = step * len*float(k - 2);
         r2 = step * len*(float(k) - 2.0 + 2.0*M_L);
         r3 = step * len*(float(k) - 2.0 + 2.0*M_R);
         r4 = step * len*float(k);
         m2 = kernal(origin + dir * r2);
         m3 = kernal(origin + dir * r3);
         for (int l = 0; l < MAXR; l++) {
            if (m2 > m3) {
               r4 = r3;
               r3 = r2;
               r2 = r4 * M_L + r1 * M_R;
               m3 = m2;
               m2 = kernal(origin + dir * r2);
            }
            else {
               r1 = r2;
               r2 = r3;
               r3 = r4 * M_R + r1 * M_L;
               m2 = m3;
               m3 = kernal(origin + dir * r3);
            }
         }
         if (m2 > 0.0) {
            r1 = step * len*float(k - 2);
            r2 = r2;
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);
            for (int l = 0; l < SOLVER; l++) {
               r3 = r1 * 0.5 + r2 * 0.5;
               m3 = kernal(origin + dir * r3);
               if (m3 > 0.0) {
                  r2 = r3;
                  m2 = m3;
               }
               else {
                  r1 = r3;
                  m1 = m3;
               }
            }
            if (r3 < 2.0 * len&&r3> step*len) {
                   sign=1;
               break;
            }
         }
         else if (m3 > 0.0) {
            r1 = step * len*float(k - 2);
            r2 = r3;
            m1 = kernal(origin + dir * r1);
            m2 = kernal(origin + dir * r2);
            for (int l = 0; l < SOLVER; l++) {
               r3 = r1 * 0.5 + r2 * 0.5;
               m3 = kernal(origin + dir * r3);
               if (m3 > 0.0) {
                  r2 = r3;
                  m2 = m3;
               }
               else {
                  r1 = r3;
                  m1 = m3;
               }
            }
            if (r3 < 2.0 * len&&r3> step*len) {
                   sign=1;
               break;
            }
         }
      }
      v2 = v1;
      v1 = v;
   }
   if (sign==1) {
      ver = origin + dir*r3 ;
       r1=ver.x*ver.x+ver.y*ver.y+ver.z*ver.z;
      n.x = kernal(ver - right * (r3*0.00025)) - kernal(ver + right * (r3*0.00025));
      n.y = kernal(ver - up * (r3*0.00025)) - kernal(ver + up * (r3*0.00025));
      n.z = kernal(ver + forward * (r3*0.00025)) - kernal(ver - forward * (r3*0.00025));
      r3 = n.x*n.x+n.y*n.y+n.z*n.z;
      n = n * (1.0 / sqrt(r3));
      ver = localdir;
      r3 = ver.x*ver.x+ver.y*ver.y+ver.z*ver.z;
      ver = ver * (1.0 / sqrt(r3));
      reflect = n * (-2.0*dot(ver, n)) + ver;
      r3 = reflect.x*0.276+reflect.y*0.920+reflect.z*0.276;
      r4 = n.x*0.276+n.y*0.920+n.z*0.276;
      r3 = max(0.0,r3);
      r3 = r3 * r3*r3*r3;
      r3 = r3 * 0.45 + r4 * 0.25 + 0.3;
      n.x = sin(r1*10.0)*0.5+0.5;
      n.y = sin(r1*10.0+2.05)*0.5+0.5;
      n.z = sin(r1*10.0-2.05)*0.5+0.5;
      color = n*r3;
   }
   gl_FragColor = vec4(color.x, color.y, color.z, 1.0);
}` + KERNEL,
      )
      gl.compileShader(fragshader)
      const infof = gl.getShaderInfoLog(fragshader)
      gl.attachShader(shaderProgram, fragshader)
      gl.linkProgram(shaderProgram)

      if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(shaderProgram)
        alert(infof + info)
      }

      glposition = gl.getAttribLocation(shaderProgram, "position")
      glright = gl.getUniformLocation(shaderProgram, "right")
      glforward = gl.getUniformLocation(shaderProgram, "forward")
      glup = gl.getUniformLocation(shaderProgram, "up")
      glorigin = gl.getUniformLocation(shaderProgram, "origin")
      glx = gl.getUniformLocation(shaderProgram, "x")
      gly = gl.getUniformLocation(shaderProgram, "y")
      gllen = gl.getUniformLocation(shaderProgram, "len")
    }

    const handleCancel = () => {
      if (kernelRef.current) {
        kernelRef.current.value = KERNEL
      }
    }

    setTimeout(() => {
      handleResize()
      initWebGL()
    }, 100)

    window.addEventListener("resize", handleResize)
    document.addEventListener("mousedown", handleMouseDown)
    document.addEventListener("mouseup", handleMouseUp)
    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("wheel", handleWheel)
    document.addEventListener("contextmenu", handleContextMenu)

    if (btnRef.current) {
      btnRef.current.addEventListener("click", handleConfigToggle)
    }

    return () => {
      console.log("[v0] Cleaning up GPU test...")
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
      window.removeEventListener("resize", handleResize)
      document.removeEventListener("mousedown", handleMouseDown)
      document.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("wheel", handleWheel)
      document.removeEventListener("contextmenu", handleContextMenu)
    }
  }, [])

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      <div className="absolute top-4 left-4 z-10">
        <h1 className="text-2xl font-bold text-white">Volume Shader GPU Test</h1>
        <p className="text-sm text-gray-300">Use mouse to rotate, wheel to zoom, right-click to pan</p>
      </div>

      <div className="absolute top-4 right-4 z-10">
        <button ref={btnRef} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded mr-2">
          CONFIG
        </button>
        <button onClick={() => window.close()} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded">
          Close
        </button>
      </div>

      <div id="main" className="flex items-center justify-center min-h-screen">
        <canvas ref={canvasRef} id="c1" width="1024" height="1024" className="max-w-full max-h-full" />
      </div>

      <div ref={configRef} id="config" className="absolute bottom-4 left-4 right-4 bg-gray-900 p-4 rounded hidden">
        <h3 className="text-lg font-semibold mb-2">Shader Configuration</h3>
        <textarea
          ref={kernelRef}
          id="kernel"
          className="w-full h-32 bg-gray-800 text-white p-2 rounded font-mono text-sm"
          placeholder="Shader kernel code..."
        />
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => {
              if (kernelRef.current) {
                const KERNEL = kernelRef.current.value
                // Apply logic here - simplified for now
                console.log("[v0] Applying new kernel:", KERNEL)
              }
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            Apply
          </button>
          <button
            onClick={() => {
              if (kernelRef.current) {
                kernelRef.current.value = `float kernal(vec3 ver){
   vec3 a;
float b,c,d,e;
   a=ver;
   for(int i=0;i<5;i++){
       b=length(a);
       c=atan(a.y,a.x)*8.0;
       e=1.0/b;
       d=acos(a.z/b)*8.0;
       b=pow(b,8.0);
       a=vec3(b*sin(d)*cos(c),b*sin(d)*sin(c),b*cos(d))+ver;
       if(b>6.0){
           break;
       }
   }
   return 4.0-a.x*a.x-a.y*a.y-a.z*a.z;
}`
              }
            }}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
