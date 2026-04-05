"use client"

import { useEffect, useRef, useState } from "react"
import { getAdProvider, ADSTERRA_SOCIAL_BAR_KEY, type AdProvider } from "./types"

/**
 * Adsterra Social Bar 广告组件
 * 固定在页面底部的横条广告，不影响主布局
 *
 * @example
 * <SocialBar />
 */
export function SocialBar() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isLoadedRef = useRef(false)
  const [isMounted, setIsMounted] = useState(false)
  const [provider, setProvider] = useState<AdProvider>('none')

  // 确保只在客户端挂载后才渲染，避免 hydration 不匹配
  useEffect(() => {
    setIsMounted(true)
    setProvider(getAdProvider())
  }, [])

  useEffect(() => {
    // 只在 Adsterra 模式下加载
    if (provider !== 'adsterra' || isLoadedRef.current) {
      return
    }

    // 检查 key 是否已配置
    if (!ADSTERRA_SOCIAL_BAR_KEY) {
      // Social Bar 未启用，静默跳过
      return
    }

    isLoadedRef.current = true

    // 创建 Adsterra Social Bar 脚本
    const script = document.createElement('script')
    script.async = true
    script.setAttribute('data-cfasync', 'false')

    // Adsterra Social Bar invoke 代码
    script.textContent = `
      (function(d, s, id) {
        var js, fjs = d.getElementsByTagName(s)[0];
        if (d.getElementById(id)) return;
        js = d.createElement(s); js.id = id;
        js.src = '//unwindjokerago.com/2/${ADSTERRA_SOCIAL_BAR_KEY}/invoke.js';
        fjs.parentNode.insertBefore(js, fjs);
      }(document, 'script', 'adsterra-social-bar'));
    `

    document.body.appendChild(script)

    // 清理函数
    return () => {
      // 移除脚本
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
      isLoadedRef.current = false
    }
  }, [provider])

  // 非 adsterra 模式或不支持时不渲染
  if (typeof window === 'undefined' || !isMounted || provider !== 'adsterra' || !ADSTERRA_SOCIAL_BAR_KEY) {
    return null
  }

  // Social Bar 是固定定位，不需要额外容器
  return <div ref={containerRef} className="adsterra-social-bar" data-adsterra-social-bar />
}
