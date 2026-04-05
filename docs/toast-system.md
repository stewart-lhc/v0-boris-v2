# Toast 通知系统

基于 Radix UI 的完整 Toast 通知系统，支持多种类型的通知和中文本地化。

## 📁 文件结构

```
components/
├── ui/
│   ├── toast.tsx          # Toast 组件定义
│   └── use-toast.ts       # Toast 状态管理和便捷方法
├── Toaster.tsx            # Toast 容器组件
└── examples/
    └── toast-examples.tsx # 使用示例
app/
├── layout.tsx             # 已添加 Toaster 组件
└── toast-test/
    └── page.tsx          # 测试页面 (访问 /toast-test)
```

## 🚀 特性

- ✅ 基于 Radix UI 的无障碍设计
- ✅ 5种通知类型：default、success、error、warning、info
- ✅ 自动关闭和手动关闭支持
- ✅ 响应式设计，适配移动端
- ✅ 与 shadcn/ui 风格完全一致
- ✅ 中文本地化支持
- ✅ WebGPU 回退专用方法
- ✅ 文件导出成功专用方法
- ✅ 支持自定义操作按钮
- ✅ TypeScript 完全支持

## 📖 使用方法

### 1. 基础用法

```typescript
import { useToast, showToast } from "@/components/ui/use-toast"

// 使用 hook
const { toast } = useToast()

toast({
  title: "通知标题",
  description: "通知内容描述",
})

// 使用便捷方法
showToast.success("成功", "操作已完成")
showToast.error("错误", "操作失败")
showToast.warning("警告", "注意事项")
showToast.info("信息", "提示内容")
```

### 2. 特殊场景

```typescript
// WebGPU 回退通知（PRD 要求的具体文案）
showToast.webgpuFallback()
// 显示："WebGPU 初始化失败，已回退至 WebGL2（可在右上角切换）。"

// 文件导出成功通知
showToast.exportSuccess("results.csv")     // 带文件名
showToast.exportSuccess()                  // 不带文件名
```

### 3. 带操作按钮

```typescript
toast({
  title: "确认操作",
  description: "此操作不可撤销",
  variant: "warning",
  action: (
    <button onClick={() => handleConfirm()}>
      确认
    </button>
  ),
})
```

### 4. 异步操作

```typescript
const loadingToast = showToast.info("处理中", "正在处理...")

try {
  await someAsyncOperation()
  loadingToast.dismiss()
  showToast.success("完成", "处理成功")
} catch (error) {
  loadingToast.dismiss()
  showToast.error("失败", "处理失败")
}
```

## 🎨 样式系统

Toast 系统使用项目的设计令牌：

- **默认色彩**：使用 `--background`、`--foreground` 等 CSS 变量
- **成功**：绿色主题 (`border-green-500/50`, `bg-green-950/80`)
- **错误**：使用 `--destructive` 设计令牌
- **警告**：黄色主题 (`border-yellow-500/50`, `bg-yellow-950/80`)
- **信息**：蓝色主题 (`border-blue-500/50`, `bg-blue-950/80`)

## 📱 响应式设计

- **桌面端**：固定在右上角，最大宽度 420px
- **移动端**：固定在顶部，全宽显示
- **动画**：使用 Radix UI 提供的滑入/滑出动画
- **手势**：支持滑动关闭（向右滑动）

## 🔧 配置选项

### 全局配置 (use-toast.ts)

```typescript
const TOAST_LIMIT = 1              // 同时显示的最大数量
const TOAST_REMOVE_DELAY = 1000000 // 关闭后的移除延迟
```

### 便捷方法

| 方法 | 描述 | 用途 |
|------|------|------|
| `showToast.success()` | 成功通知 | 操作完成、保存成功等 |
| `showToast.error()` | 错误通知 | 网络错误、操作失败等 |
| `showToast.warning()` | 警告通知 | 重要提醒、确认操作等 |
| `showToast.info()` | 信息通知 | 一般提示、状态更新等 |
| `showToast.webgpuFallback()` | WebGPU回退 | GPU初始化失败时使用 |
| `showToast.exportSuccess()` | 导出成功 | 文件导出完成时使用 |

## 🧪 测试

访问 `/toast-test` 页面测试所有 Toast 功能。

## 🔄 集成示例

在 GPU 测试页面中的典型使用：

```typescript
// WebGPU 初始化失败时
if (!webgpuSupported) {
  showToast.webgpuFallback()
}

// 测试完成时
showToast.success("测试完成", `平均FPS: ${fps.toFixed(1)}`)

// 导出结果时
try {
  const filename = await exportResults(data)
  showToast.exportSuccess(filename)
} catch (error) {
  showToast.error("导出失败", "请检查浏览器权限")
}

// 测试错误时
showToast.error("测试失败", "着色器编译错误")
```

## 💡 最佳实践

1. **使用语义化的变体**：根据消息类型选择合适的变体
2. **保持消息简洁**：标题简短，描述具体
3. **异步操作**：显示加载状态，完成后更新通知
4. **错误处理**：始终为异步操作提供错误通知
5. **用户体验**：避免过于频繁的通知，重要信息才使用 Toast
6. **可访问性**：Toast 会自动获得焦点，支持键盘操作

## 🌐 本地化

当前支持中文，所有内置消息都已本地化：
- WebGPU回退消息：符合 PRD 要求的具体文案
- 导出成功消息：中文描述，支持文件名显示
- 错误提示：友好的中文错误信息

## 🔗 相关文件

- 查看 `components/examples/toast-examples.tsx` 了解更多使用示例
- 在 `app/toast-test/page.tsx` 中测试所有功能
- Toast 样式定义在 `components/ui/toast.tsx`
- 状态管理在 `components/ui/use-toast.ts`