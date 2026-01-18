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

    // 创建内联脚本设置 atOptions（确保在 invoke.js 之前执行）
    const optionsScript = document.createElement("script")
    optionsScript.type = "text/javascript"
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

    // 创建 invoke.js 脚本（协议相对 URL，自动匹配 http/https）
    const invokeScript = document.createElement("script")
    invokeScript.type = "text/javascript"
    invokeScript.src = `//contemplatepushed.com/${config.key}/invoke.js`
    invokeScript.async = true

    // 先添加内联脚本，再添加外部脚本
    container.appendChild(optionsScript)

    // 延迟添加 invoke.js，确保 atOptions 已设置
    const loadInvokeScript = () => {
      container.appendChild(invokeScript)
    }

    // 使用 requestAnimationFrame 确保内联脚本已执行
    requestAnimationFrame(() => {
      requestAnimationFrame(loadInvokeScript)
    })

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
