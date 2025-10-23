import { Metadata } from "next"

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googlebot: {
      index: false,
      follow: true,
    },
  },
  title: "Toast 测试 - 内部页面",
  description: "Toast通知系统测试页面",
}

export default function ToastTestLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}