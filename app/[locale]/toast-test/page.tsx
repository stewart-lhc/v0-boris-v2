/**
 * Toast系统测试页面
 *
 * 这个页面用于测试所有Toast功能
 * 内部测试页面，不加入搜索引擎索引
 */

"use client"

import { showToast, useToast } from "@/components/ui/use-toast"
import { Metadata } from "next"

// 为所有语言版本添加noindex
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: true,
    googlebot: {
      index: false,
      follow: true,
    },
  },
  title: "Toast 测试",
  description: "Toast通知系统测试页面",
}

export default function ToastTestPage() {
  const { toast } = useToast()

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">Toast 通知系统测试</h1>
        <p className="text-muted-foreground">
          点击下方按钮测试不同类型的Toast通知
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 基本Toast */}
        <div className="space-y-2">
          <h3 className="font-semibold">基本Toast</h3>
          <button
            onClick={() => toast({
              title: "基本通知",
              description: "这是一个基本的Toast通知消息。",
            })}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            显示基本Toast
          </button>
        </div>

        {/* 成功Toast */}
        <div className="space-y-2">
          <h3 className="font-semibold text-green-400">成功通知</h3>
          <button
            onClick={() => showToast.success("操作成功", "您的操作已成功完成。")}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            显示成功Toast
          </button>
        </div>

        {/* 错误Toast */}
        <div className="space-y-2">
          <h3 className="font-semibold text-red-400">错误通知</h3>
          <button
            onClick={() => showToast.error("操作失败", "发生了一些错误，请重试。")}
            className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            显示错误Toast
          </button>
        </div>

        {/* 警告Toast */}
        <div className="space-y-2">
          <h3 className="font-semibold text-yellow-400">警告通知</h3>
          <button
            onClick={() => showToast.warning("注意", "这个操作可能会影响系统性能。")}
            className="w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
          >
            显示警告Toast
          </button>
        </div>

        {/* 信息Toast */}
        <div className="space-y-2">
          <h3 className="font-semibold text-blue-400">信息通知</h3>
          <button
            onClick={() => showToast.info("提示信息", "这里是一些有用的提示信息。")}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            显示信息Toast
          </button>
        </div>

        {/* WebGPU回退Toast */}
        <div className="space-y-2">
          <h3 className="font-semibold text-orange-400">WebGPU回退</h3>
          <button
            onClick={() => showToast.webgpuFallback()}
            className="w-full px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
          >
            WebGPU回退通知
          </button>
        </div>
      </div>

      <div className="border-t pt-8 space-y-4">
        <h2 className="text-2xl font-bold">特殊场景测试</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 导出成功 */}
          <div className="space-y-2">
            <h3 className="font-semibold">文件导出</h3>
            <div className="space-x-2">
              <button
                onClick={() => showToast.exportSuccess("benchmark_results.csv")}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
              >
                导出成功（带文件名）
              </button>
              <button
                onClick={() => showToast.exportSuccess()}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
              >
                导出成功（无文件名）
              </button>
            </div>
          </div>

          {/* 带操作按钮的Toast */}
          <div className="space-y-2">
            <h3 className="font-semibold">带操作按钮</h3>
            <button
              onClick={() => toast({
                title: "需要确认",
                description: "此操作将删除所有数据，是否继续？",
                variant: "warning",
                action: (
                  <button
                    className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring"
                    onClick={() => showToast.success("已确认", "操作已执行")}
                  >
                    确认
                  </button>
                ),
              })}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors text-sm"
            >
              显示确认Toast
            </button>
          </div>
        </div>
      </div>

      <div className="border-t pt-8 space-y-4">
        <h2 className="text-2xl font-bold">异步操作测试</h2>

        <button
          onClick={async () => {
            const loadingToast = showToast.info("处理中", "正在执行异步操作...")

            try {
              // 模拟异步操作
              await new Promise(resolve => setTimeout(resolve, 2000))

              loadingToast.dismiss()
              showToast.success("完成", "异步操作已成功完成！")
            } catch (error) {
              loadingToast.dismiss()
              showToast.error("失败", "异步操作执行失败")
            }
          }}
          className="px-6 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
        >
          测试异步操作Toast
        </button>
      </div>

      <div className="text-center text-sm text-muted-foreground pt-8">
        <p>Toast通知会出现在屏幕右上角（桌面端）或顶部（移动端）</p>
      </div>
    </div>
  )
}