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

    // 创建内联脚本设置 atOptions（添加到 head 中）
    const optionsScript = document.createElement("script")
    optionsScript.type = "text/javascript"
    optionsScript.id = `atOptions-${containerId}`
    optionsScript.text = `
      (function() {
        window.atOptions = {
          'key': '${config.key}',
          'format': 'iframe',
          'height': ${config.size.height},
          'width': ${config.size.width},
          'params': {}
        };
      })();
    `

    // 创建 invoke.js 脚本（添加到 head 中，确保加载）
    const invokeScript = document.createElement("script")
    invokeScript.type = "text/javascript"
    invokeScript.src = `//contemplatepushed.com/${config.key}/invoke.js`
    invokeScript.async = true
    invokeScript.id = `invoke-${containerId}`

    // 将脚本添加到 head 而不是容器，确保浏览器加载
    document.head.appendChild(optionsScript)

    // 延迟添加 invoke.js，确保 atOptions 已设置
    const loadInvokeScript = () => {
      document.head.appendChild(invokeScript)
    }

    // 使用 setTimeout 确保 DOM 已渲染
    setTimeout(() => {
      loadInvokeScript()
    }, 0)

    // 清理函数 - 移除脚本标签
    return () => {
      const optsToRemove = document.getElementById(`atOptions-${containerId}`)
      const invokeToRemove = document.getElementById(`invoke-${containerId}`)
      if (optsToRemove) optsToRemove.remove()
      if (invokeToRemove) invokeToRemove.remove()
    }
  }, [slot, config.key, config.size.height, config.size.width, containerId])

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
