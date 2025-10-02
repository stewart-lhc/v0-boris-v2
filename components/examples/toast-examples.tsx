/**
 * Toast 通知系统使用示例
 *
 * 这个文档演示了如何在各种场景中使用Toast通知系统
 */

import { useToast, showToast } from "@/components/ui/use-toast"

// ====================
// 1. 基础用法示例
// ====================

export function BasicToastExample() {
  const { toast } = useToast()

  const handleBasicToast = () => {
    toast({
      title: "基本通知",
      description: "这是一个基本的Toast通知。",
    })
  }

  return (
    <button onClick={handleBasicToast}>
      显示基本Toast
    </button>
  )
}

// ====================
// 2. 不同类型的Toast示例
// ====================

export function ToastTypesExample() {
  const handleSuccessToast = () => {
    showToast.success("操作成功", "您的操作已成功完成。")
  }

  const handleErrorToast = () => {
    showToast.error("操作失败", "请检查网络连接后重试。")
  }

  const handleWarningToast = () => {
    showToast.warning("注意", "这个操作无法撤销。")
  }

  const handleInfoToast = () => {
    showToast.info("提示", "新版本现已可用。")
  }

  return (
    <div className="space-x-4">
      <button onClick={handleSuccessToast}>成功</button>
      <button onClick={handleErrorToast}>错误</button>
      <button onClick={handleWarningToast}>警告</button>
      <button onClick={handleInfoToast}>信息</button>
    </div>
  )
}

// ====================
// 3. WebGPU回退Toast示例
// ====================

export function WebGPUFallbackExample() {
  const handleWebGPUFallback = () => {
    // 这是PRD中要求的具体文案
    showToast.webgpuFallback()
  }

  return (
    <button onClick={handleWebGPUFallback}>
      模拟WebGPU回退
    </button>
  )
}

// ====================
// 4. 文件导出成功Toast示例
// ====================

export function ExportSuccessExample() {
  const handleExportSuccess = () => {
    showToast.exportSuccess("benchmark_results.csv")
  }

  const handleExportSuccessNoFilename = () => {
    showToast.exportSuccess()
  }

  return (
    <div className="space-x-4">
      <button onClick={handleExportSuccess}>
        导出成功（带文件名）
      </button>
      <button onClick={handleExportSuccessNoFilename}>
        导出成功（无文件名）
      </button>
    </div>
  )
}

// ====================
// 5. 带操作按钮的Toast示例
// ====================

export function ToastWithActionExample() {
  const { toast } = useToast()

  const handleToastWithAction = () => {
    toast({
      title: "有新的更新",
      description: "发现新版本，是否立即更新？",
      variant: "info",
      action: (
        <button
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring"
          onClick={() => {
            // 执行更新逻辑
            console.log("开始更新...")
          }}
        >
          更新
        </button>
      ),
    })
  }

  return (
    <button onClick={handleToastWithAction}>
      显示带操作按钮的Toast
    </button>
  )
}

// ====================
// 6. 在异步操作中使用Toast
// ====================

export function AsyncToastExample() {
  const handleAsyncOperation = async () => {
    // 显示加载中的Toast
    const loadingToast = showToast.info("处理中", "正在处理您的请求...")

    try {
      // 模拟异步操作
      await new Promise(resolve => setTimeout(resolve, 2000))

      // 关闭加载Toast并显示成功Toast
      loadingToast.dismiss()
      showToast.success("处理完成", "您的请求已成功处理。")
    } catch (error) {
      // 关闭加载Toast并显示错误Toast
      loadingToast.dismiss()
      showToast.error("处理失败", "请稍后重试。")
    }
  }

  return (
    <button onClick={handleAsyncOperation}>
      异步操作示例
    </button>
  )
}

// ====================
// 7. 在GPU测试页面中的集成示例
// ====================

export function GPUTestIntegrationExample() {
  // 在GPU测试页面中可能的使用场景

  const handleWebGPUInitFailed = () => {
    showToast.webgpuFallback()
  }

  const handleExportResults = async (results: any) => {
    try {
      // 导出逻辑
      const filename = `gpu_test_${Date.now()}.csv`
      // ... 实际导出代码
      showToast.exportSuccess(filename)
    } catch (error) {
      showToast.error("导出失败", "无法保存测试结果，请重试。")
    }
  }

  const handleTestError = (error: string) => {
    showToast.error("测试错误", error)
  }

  const handleTestComplete = (fps: number) => {
    showToast.success("测试完成", `平均FPS: ${fps.toFixed(1)}`)
  }

  return (
    <div className="space-y-4">
      <button onClick={handleWebGPUInitFailed}>
        WebGPU初始化失败
      </button>
      <button onClick={() => handleExportResults({})}>
        导出测试结果
      </button>
      <button onClick={() => handleTestError("着色器编译失败")}>
        测试错误
      </button>
      <button onClick={() => handleTestComplete(60.5)}>
        测试完成
      </button>
    </div>
  )
}

// ====================
// 8. 在表单提交中使用Toast
// ====================

export function FormSubmissionExample() {
  const handleFormSubmit = async (formData: FormData) => {
    try {
      // 显示提交中的Toast
      const submittingToast = showToast.info("提交中", "正在保存您的设置...")

      // 模拟表单提交
      await new Promise(resolve => setTimeout(resolve, 1500))

      submittingToast.dismiss()
      showToast.success("保存成功", "您的设置已保存。")
    } catch (error) {
      showToast.error("保存失败", "请检查网络连接后重试。")
    }
  }

  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      handleFormSubmit(new FormData(e.target as HTMLFormElement))
    }}>
      {/* 表单字段 */}
      <button type="submit">保存设置</button>
    </form>
  )
}