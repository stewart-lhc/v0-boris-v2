"use client"

import { useEffect, useRef, useId } from "react"
import { type AdSlot, ADSTERRA_CONFIG } from "./types"

interface AdsterraAdProps {
  slot: AdSlot
  className?: string
}

export function AdsterraAd({ slot, className = "" }: AdsterraAdProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const uniqueId = useId().replace(/:/g, '-')
  const config = ADSTERRA_CONFIG[slot]

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const containerId = `adsterra-${slot}-${uniqueId}`
    container.id = containerId

    // 创建 atOptions 脚本
    const optionsScript = document.createElement("script")
    optionsScript.type = "text/javascript"
    optionsScript.text = `
      atOptions = {
        'key': '${config.key}',
        'format': 'iframe',
        'height': ${config.size.height},
        'width': ${config.size.width},
        'params': {}
      };
    `

    // 创建 invoke 脚本
    const invokeScript = document.createElement("script")
    invokeScript.type = "text/javascript"
    invokeScript.src = `https://contemplatepushed.com/${config.key}/invoke.js`
    invokeScript.async = true

    // 添加脚本到容器
    container.appendChild(optionsScript)
    container.appendChild(invokeScript)

    // 清理函数
    return () => {
      if (container) {
        container.innerHTML = ""
      }
    }
  }, [slot, config.key, config.size.height, config.size.width, uniqueId])

  return (
    <div
      ref={containerRef}
      className={`adsterra-container ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: config.size.width,
        minHeight: config.size.height,
      }}
      data-ad-slot={slot}
    />
  )
}
