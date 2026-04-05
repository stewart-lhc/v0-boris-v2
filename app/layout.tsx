import type React from "react"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"

// 移除语言相关的元数据，这些将在[locale]/layout.tsx中处理

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // This is just a pass-through layout
  // The actual html/body tags are in app/[locale]/layout.tsx
  return children
}
