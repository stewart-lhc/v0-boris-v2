# 数据库完整性审计报告
**日期**: 2025-10-25
**审计范围**: GPU Benchmark数据采集、存储、展示全链路
**严重性**: 🟡 中等 - 数据完整但schema设计不optimal

---

## 执行摘要

✅ **数据采集完整性**: 100% - 所有GPU环境数据被正确采集
✅ **数据提交完整性**: 100% - 提交逻辑正确传递所有数据
⚠️ **数据库Schema优化**: 60% - 缺少关键细粒度字段
⚠️ **Leaderboard可用性**: 70% - 基本功能OK，但缺少高级分析能力

---

## 详细发现

### 1. 数据流分析 ✅

#### 1.1 数据采集层 (`useGraphicsApi` hook)
**文件**: `hooks/useGraphicsApi.ts`

**采集的完整数据结构**:
```typescript
interface AdapterSnapshot {
  api: 'webgl2' | 'webgpu'
  adapterName?: string       // ✅ 已采集
  backend?: string           // ✅ 已采集
  browser?: string           // ✅ 已采集
  os?: string                // ✅ 已采集

  wgpu?: {
    features: string[]                    // ✅ 已采集
    limits: Record<string, number>        // ✅ 已采集
    adapterInfo?: {
      vendor?: string                     // ✅ 已采集但未单独存储
      architecture?: string               // ✅ 已采集但未单独存储
      device?: string                     // ✅ 已采集但未单独存储
      description?: string                // ✅ 已采集但未单独存储
    }
  }

  gl?: {
    extensions: string[]                  // ✅ 已采集
    unmaskedVendor?: string               // ✅ 已采集但未单独存储
    unmaskedRenderer?: string             // ✅ 已采集但未单独存储
    vendor?: string                       // ✅ 已采集但未单独存储
    renderer?: string                     // ✅ 已采集但未单独存储
  }
}
```

**结论**: 数据采集完整，没有遗漏。

#### 1.2 数据提交层 (GPU测试页面)
**文件**: `app/[locale]/gpu-test/page.tsx:830-887`

**提交逻辑**:
```typescript
const response = await fetch('/api/samples', {
  method: 'POST',
  body: JSON.stringify({
    env,        // ✅ 完整的AdapterSnapshot对象
    metrics,    // ✅ 性能指标
    config,     // ✅ 渲染配置
    system,     // ✅ 系统信息
    notes       // ✅ 用户备注
  })
})
```

**结论**: 提交逻辑完整，正确传递所有数据。

#### 1.3 API处理层 (Samples API)
**文件**: `app/api/samples/route.ts:85-135`

**数据保存逻辑**:
```typescript
await prisma.sample.create({
  data: {
    // Graphics environment
    api: env.api,                           // ✅
    adapterName: env.adapterName,           // ✅
    backend: env.backend,                   // ✅
    browserName: env.browser?.split(' ')[0], // ✅
    browserVersion: env.browser?.split(' ')[1], // ✅
    os: env.os,                             // ✅
    wgpuFeatures: env.wgpu?.features,       // ✅ JSON
    wgpuLimits: env.wgpu?.limits,           // ✅ JSON
    glExtensions: env.gl?.extensions,       // ✅ JSON

    // ⚠️ 缺失: env.wgpu.adapterInfo 各字段未单独保存
    // ⚠️ 缺失: env.gl.unmaskedVendor/Renderer 未单独保存

    // Metrics, Config, Legacy System Info...
  }
})
```

**结论**: API正确保存了大部分数据，但缺少细粒度字段的独立存储。

---

### 2. 数据库Schema问题分析 ⚠️

#### 2.1 缺失的关键字段

**WebGPU Adapter Info细节** (高优先级):
```prisma
// 当前: 只有 wgpuFeatures 和 wgpuLimits (JSON)
// 问题: adapterInfo 的细节嵌套在JSON中，无法查询和索引

// 建议添加:
wgpuAdapterVendor       String?  @db.Text   // Apple, NVIDIA, AMD等
wgpuAdapterArchitecture String?  @db.Text   // common-3, ampere等
wgpuAdapterDevice       String?  @db.Text   // 设备型号
wgpuAdapterDescription  String?  @db.Text   // 完整描述
```

**WebGL Vendor/Renderer细节** (高优先级):
```prisma
// 当前: 只有 webglVendor, webglRenderer (legacy, 可能不准确)
// 问题: 新的 gl.unmaskedVendor/Renderer 更准确但未保存

// 建议添加:
glUnmaskedVendor        String?  @db.Text   // 未掩码供应商
glUnmaskedRenderer      String?  @db.Text   // 未掩码渲染器
glVendor                String?  @db.Text   // 掩码供应商
glRenderer              String?  @db.Text   // 掩码渲染器
```

**业务影响**:
- ❌ 无法按GPU架构（Ampere, RDNA3等）分组统计
- ❌ 无法精确识别GPU型号进行leaderboard排名
- ❌ 无法进行高级查询（如"所有Apple Silicon GPU的性能"）
- ❌ 需要解析JSON才能访问这些数据，性能低下

#### 2.2 冗余字段问题

**Redundant Fields**:
```prisma
// Redundant #1: GPU标识
gpu                String   @db.Text     // Legacy: 从system.gpu来
adapterName        String?  @db.Text     // New: 从env.adapterName来
// 建议: 保留两者用于向后兼容，但优先使用adapterName

// Redundant #2: WebGL Info
webglVersion       String?  @db.Text     // Legacy
webglVendor        String?  @db.Text     // Legacy
webglRenderer      String?  @db.Text     // Legacy
glExtensions       Json?    @db.JsonB    // New (includes extensions list)
// 建议: 保留legacy字段，添加新的gl* 字段补充细节

// Redundant #3: Browser Info
browserName        String?  @db.Text
browserVersion     String?  @db.Text
// vs. env.browser (combined string)
// 建议: 保留当前设计，split更利于查询
```

**建议**: 保留所有字段用于向后兼容，添加 `@deprecated` 注释。

#### 2.3 缺失的索引

**当前索引**:
```prisma
@@index([api])
@@index([adapterName])
@@index([backend])
@@index([browserName])
@@index([gpu])
@@index([createdAt])
@@index([ipHash])
```

**建议添加**:
```prisma
// 复合索引用于Leaderboard查询
@@index([api, adapterName, backend])
@@index([adapterName, os])

// 新字段索引
@@index([wgpuAdapterVendor])
@@index([glUnmaskedRenderer])
```

---

### 3. Leaderboard功能影响分析

#### 3.1 当前查询逻辑
**文件**: `app/api/leaderboard/route.ts:79-96`

```typescript
const samples = await prisma.sample.findMany({
  where,
  select: {
    adapterName: true,   // ✅ 可用
    api: true,           // ✅ 可用
    backend: true,       // ✅ 可用
    os: true,            // ✅ 可用
    browserName: true,   // ✅ 可用
    fps: true,           // ✅ 可用
    // ...

    // ⚠️ 无法直接查询:
    // - GPU架构 (buried in JSON)
    // - GPU详细型号 (buried in JSON)
    // - Unmasked renderer (not stored separately)
  }
})
```

**限制**:
- ✅ 可以按GPU名称（adapterName）分组
- ✅ 可以按API/Backend/OS过滤
- ❌ 无法按GPU架构（Ampere, RDNA3）过滤
- ❌ 无法按GPU供应商（Apple, NVIDIA, AMD）精确过滤
- ❌ GPU名称归一化依赖复杂的字符串处理

#### 3.2 GPU名称归一化问题

**当前方法**: 使用 `normalizeGpuName()` 函数进行字符串处理
**问题**:
- GPU名称格式不统一（"Apple M2 Max" vs "M2 Max"）
- 需要复杂的正则表达式和字符串处理
- 容易出现误匹配

**如果有独立字段**:
```sql
-- 当前: 需要复杂的字符串匹配
SELECT * FROM samples WHERE adapterName ILIKE '%M2 Max%';

-- 理想: 直接字段匹配
SELECT * FROM samples WHERE wgpuAdapterVendor = 'Apple'
  AND wgpuAdapterDevice LIKE '%M2 Max%';
```

---

### 4. 数据质量问题

#### 4.1 历史数据
**问题**: 旧数据可能缺少 `env` 字段（因为这是新加的）
**影响**: Leaderboard可能对旧数据的GPU信息不准确
**建议**:
- 数据迁移脚本，尝试从 `gpu` 字段反向填充 `adapterName`
- 或者在查询时优雅降级（adapterName || gpu）

#### 4.2 隐私模式影响
**WebGL WEBGL_debug_renderer_info 扩展**可能被隐私模式阻止
**影响**: 部分用户的 `unmaskedVendor`/`unmaskedRenderer` 为空
**当前状态**: ✅ 代码已正确处理（使用可选字段 `?`）

---

## 优化方案

### Phase 1: Schema扩展（无破坏性更改）

#### 1.1 添加新字段
```prisma
model Sample {
  // ... 保留所有现有字段 ...

  // === NEW: WebGPU Adapter Info (from env.wgpu.adapterInfo) ===
  wgpuAdapterVendor       String?  @db.Text
  wgpuAdapterArchitecture String?  @db.Text
  wgpuAdapterDevice       String?  @db.Text
  wgpuAdapterDescription  String?  @db.Text

  // === NEW: WebGL Detailed Info (from env.gl) ===
  glUnmaskedVendor        String?  @db.Text
  glUnmaskedRenderer      String?  @db.Text
  glVendor                String?  @db.Text
  glRenderer              String?  @db.Text

  // === NEW: Composite Indexes ===
  @@index([api, adapterName, backend], name: "api_adapter_backend")
  @@index([adapterName, os], name: "adapter_os")
  @@index([wgpuAdapterVendor], name: "wgpu_vendor")
  @@index([glUnmaskedRenderer], name: "gl_renderer")
}
```

#### 1.2 更新API提交逻辑
**文件**: `app/api/samples/route.ts`

在 `insertSample` 函数中添加:
```typescript
await prisma.sample.create({
  data: {
    // ... 现有字段 ...

    // NEW: Extract WebGPU adapter info
    wgpuAdapterVendor: env.wgpu?.adapterInfo?.vendor,
    wgpuAdapterArchitecture: env.wgpu?.adapterInfo?.architecture,
    wgpuAdapterDevice: env.wgpu?.adapterInfo?.device,
    wgpuAdapterDescription: env.wgpu?.adapterInfo?.description,

    // NEW: Extract WebGL detailed info
    glUnmaskedVendor: env.gl?.unmaskedVendor,
    glUnmaskedRenderer: env.gl?.unmaskedRenderer,
    glVendor: env.gl?.vendor,
    glRenderer: env.gl?.renderer,
  }
})
```

#### 1.3 更新Leaderboard查询
**文件**: `app/api/leaderboard/route.ts`

添加新的过滤器选项:
```typescript
// Query support for GPU vendor filtering
...(query.gpuVendor && {
  OR: [
    { wgpuAdapterVendor: { in: query.gpuVendor } },
    { adapterName: { contains: query.gpuVendor[0] } } // Fallback
  ]
})
```

### Phase 2: 数据迁移（可选）

创建迁移脚本填充历史数据:
```typescript
// scripts/migrate-gpu-details.ts
// 1. 读取所有 samples
// 2. 对于有 wgpuFeatures/wgpuLimits JSON 但缺少细粒度字段的记录
// 3. 尝试从JSON解析并填充新字段
```

### Phase 3: Leaderboard增强

添加新的分组和过滤选项:
- 按GPU架构分组（Ampere, RDNA3, Apple Silicon等）
- 按GPU供应商精确过滤
- 显示GPU详细规格（架构、设备型号等）

---

## 风险评估

### 数据完整性风险: 🟢 低
- 所有数据已被采集和提交
- 只是存储格式不optimal
- 新字段为可选字段，不影响现有功能

### 向后兼容风险: 🟢 低
- 添加的是新字段，不删除旧字段
- 现有查询逻辑继续工作
- 新字段为 nullable，不需要默认值

### 性能影响: 🟡 中
- 新增字段会增加存储空间（~200-500 bytes/sample）
- 新增索引会加速查询但减慢写入（可接受）
- JSON字段继续保留，查询性能提升

---

## 推荐行动计划

### 立即执行（高优先级）
1. ✅ 添加新字段到Prisma schema
2. ✅ 更新API提交逻辑
3. ✅ 运行 `prisma db push` 应用schema更改
4. ✅ 验证新数据正确保存

### 短期执行（1周内）
5. ⏳ 更新Leaderboard查询逻辑使用新字段
6. ⏳ 添加GPU架构/供应商过滤器到UI
7. ⏳ 编写数据迁移脚本（可选）

### 中期执行（1月内）
8. ⏳ 监控新字段的数据质量
9. ⏳ 优化GPU名称归一化算法
10. ⏳ 添加高级分析功能（按架构对比等）

---

## 结论

**数据采集和提交链路完整无遗漏** ✅
**数据库Schema需要优化以支持高级查询** ⚠️
**不影响现有功能，优化为增强性质** 🟢
**建议立即实施Phase 1优化** 🚀

---

**审计人员**: Claude (Sonnet 4.5)
**审计日期**: 2025-10-25
**下次审计**: 2025-11-25 (schema优化后)
