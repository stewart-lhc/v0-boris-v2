## 需求1 交付包（详细实现说明 + 可直接落地的代码骨架）

### 范围

* 在支持 WebGPU 的环境默认启用 WebGPU，保留 WebGL2 回退与手动切换。
* 统一采集并展示 `API / Adapter / Backend / Browser / OS / Features`，写入样本与 CSV。
* 失败与回退路径清晰（初始化失败、权限受限、信息不可用）。

### 非目标

* 不在本期引入渲染内容改写；仅初始化与环境采集、UI 与数据打通。

---

### 用户故事 & 验收标准（Given/When/Then）

1. **默认选择 WebGPU**

   * Given 浏览器支持 WebGPU，When 进入首页，Then 默认使用 WebGPU 并显示“实验性”角标，可切换到 WebGL2。
2. **自动回退**

   * Given WebGPU 初始化失败（`requestAdapter` 或 `requestDevice` 抛错/返回空），When 用户发起测试，Then 自动回退到 WebGL2 并提示“已回退”，测试可继续。
3. **环境信息条**

   * Given 测试完成，When 展示结果页，Then 顶部信息条包含：`API · Adapter · Backend · Browser · OS`，hover 展示 features/limits 摘要。
4. **采集与导出**

   * Given 用户下载 CSV 或查看样本 JSON，When 打开文件，Then 必含 `api/adapter/backend/browser/os/features` 字段；未知项为空值，不影响解析。

---

### UI 规格

* **API 切换控件**：`API: WebGPU (默认) | WebGL2`；同时支持 URL 强制参数 `?api=webgl2|webgpu`（优先级高于自动探测）。
* **信息条（Result Header）**：

  * 主行：`WebGPU · Apple M2 Max · Metal · Chrome 128 · macOS 14.5`
  * 次行（hover 卡片）：`features: timestamp-query, shader-f16 | limits: maxStorageBufferBindingSize=...`
* **回退 Toast**：`WebGPU 初始化失败，已回退至 WebGL2（可在右上角切换）。`

---

### TypeScript 类型（可直接复制）

```ts
export type ApiType = 'webgl2' | 'webgpu';

export interface WgpuSnapshot {
  features: string[];
  limits: Record<string, number>;
  adapterInfo?: {
    vendor?: string;          // 可能为空（取决于浏览器隐私策略）
    architecture?: string;
    device?: string;
    description?: string;     // 常用作 adapter 名称
  };
}

export interface GlSnapshot {
  extensions: string[];
  unmaskedVendor?: string;    // 需 WEBGL_debug_renderer_info
  unmaskedRenderer?: string;  // 需 WEBGL_debug_renderer_info
  vendor?: string;            // gl.VENDOR（掩码值）
  renderer?: string;          // gl.RENDERER（掩码值）
}

export interface AdapterSnapshot {
  api: ApiType;
  adapterName?: string;       // 统一的人类可读名称
  backend?: string;           // 解析自 ANGLE 字符串或 WebGPU 平台（Metal/Vulkan/D3D12）
  browser: string;            // UA-CH 或 UA 解析
  os: string;                 // 平台与版本
  wgpu?: WgpuSnapshot;
  gl?: GlSnapshot;
}
```

---

### React 代码骨架（初始化与切换）

```tsx
// hooks/useGraphicsApi.ts
import { useEffect, useMemo, useState } from 'react';
import { detectBrowserOs } from '../utils/ua';

export function useGraphicsApi() {
  const [api, setApi] = useState<'webgpu'|'webgl2'>(() => {
    const q = new URLSearchParams(location.search).get('api');
    if (q === 'webgl2') return 'webgl2';
    if (q === 'webgpu') return 'webgpu';
    return (navigator as any).gpu ? 'webgpu' : 'webgl2';
  });

  const [env, setEnv] = useState<AdapterSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      setError(null);
      try {
        if (api === 'webgpu') {
          const adapter = await (navigator as any).gpu?.requestAdapter();
          if (!adapter) throw new Error('No WebGPU adapter');

          // 某些浏览器提供 adapter.info；保持可选链
          const info = (adapter as any).info as any | undefined;
          const device = await adapter.requestDevice({});

          const features = Array.from(device.features?.values?.() ?? []);
          const limits: Record<string, number> = {};
          for (const [k, v] of Object.entries((device as any).limits ?? {})) limits[k] = Number(v as any);

          const { browser, os } = detectBrowserOs();
          if (!cancelled) setEnv({
            api: 'webgpu',
            adapterName: info?.description,
            backend: guessBackendFromWgpu(),
            browser, os,
            wgpu: { features, limits, adapterInfo: info ?? {} },
          });
        } else {
          const canvas = document.createElement('canvas');
          const gl = canvas.getContext('webgl2', { antialias: false });
          if (!gl) throw new Error('No WebGL2 context');

          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const unmaskedVendor = ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : undefined;
          const unmaskedRenderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : undefined;
          const vendor = gl.getParameter(gl.VENDOR);
          const renderer = gl.getParameter(gl.RENDERER);
          const extensions = gl.getSupportedExtensions() ?? [];

          const { browser, os } = detectBrowserOs();
          if (!cancelled) setEnv({
            api: 'webgl2',
            adapterName: unmaskedRenderer ?? renderer ?? undefined,
            backend: guessBackendFromAngle(unmaskedRenderer ?? renderer ?? ''),
            browser, os,
            gl: { extensions, unmaskedVendor, unmaskedRenderer, vendor, renderer },
          });
        }
      } catch (e: any) {
        if (api === 'webgpu') {
          // 回退到 WebGL2
          console.warn('WebGPU init failed, fallback:', e);
          setApi('webgl2');
          setError('WebGPU 初始化失败，已回退至 WebGL2');
        } else {
          setError(e?.message ?? '初始化失败');
        }
      }
    }

    init();
    return () => { cancelled = true; };
  }, [api]);

  return { api, setApi, env, error } as const;
}

function guessBackendFromAngle(renderer: string): string | undefined {
  // 典型字符串："ANGLE (NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0)"
  const m = /ANGLE \((.*)\)/.exec(renderer);
  if (!m) return undefined;
  const inside = m[1];
  if (/Direct3D/i.test(inside) || /D3D/i.test(inside)) return 'ANGLE-D3D11/12';
  if (/Vulkan/i.test(inside)) return 'ANGLE-Vulkan';
  if (/Metal/i.test(inside)) return 'ANGLE-Metal';
  if (/OpenGL/i.test(inside) || /OpenGL ES/i.test(inside)) return 'ANGLE-OpenGL';
  return 'ANGLE';
}

function guessBackendFromWgpu(): string | undefined {
  // 简化：可根据平台与 UA 推断；详细后续接入 adapter.info
  if (/Mac|iPhone|iPad/.test(navigator.platform)) return 'Metal';
  if (/Win/.test(navigator.platform)) return 'D3D12';
  return undefined; // Linux/ChromeOS 可能为 Vulkan
}
```

```tsx
// components/ApiSelector.tsx
export function ApiSelector({ api, setApi, error }: { api:'webgpu'|'webgl2'; setApi:(a:any)=>void; error?:string|null }) {
  return (
    <div className="flex items-center gap-3">
      <label>API:</label>
      <select value={api} onChange={e=>setApi(e.target.value as any)}>
        <option value="webgpu">WebGPU (实验性)</option>
        <option value="webgl2">WebGL2</option>
      </select>
      {error && <span className="text-amber-600">{error}</span>}
    </div>
  );
}
```

```tsx
// components/ResultHeader.tsx
export function ResultHeader({ env }: { env: AdapterSnapshot|null }) {
  if (!env) return null;
  const base = [env.api.toUpperCase(), env.adapterName, env.backend, env.browser, env.os]
    .filter(Boolean).join(' · ');
  return (
    <div className="text-sm text-gray-300">
      <div>{base}</div>
      {env.wgpu && (
        <details>
          <summary>features/limits</summary>
          <div>features: {env.wgpu.features.join(', ')}</div>
          <div>limits: {Object.entries(env.wgpu.limits).slice(0,8).map(([k,v])=>`${k}=${v}`).join(', ')} ...</div>
        </details>
      )}
      {env.gl && (
        <details>
          <summary>extensions</summary>
          <div>{env.gl.extensions.slice(0,20).join(', ')} ...</div>
        </details>
      )}
    </div>
  );
}
```

---

### 画布配置（WebGPU 推荐格式）

```ts
// webgpu/canvas.ts
export function configureCanvas(device: GPUDevice, canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgpu') as GPUCanvasContext;
  const format = (navigator as any).gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: 'premultiplied' });
  return { context, format };
}
```

---

### 数据打通（API 与表字段）

* **POST **``（匿名）：

```json
{
  "api": "webgpu",
  "adapterName": "Apple M2 Max",
  "backend": "Metal",
  "browser": "Chrome 128",
  "os": "macOS 14.5",
  "wgpuFeatures": ["timestamp-query","shader-f16"],
  "wgpuLimits": {"maxStorageBufferBindingSize":2147483647},
  "glExtensions": ["EXT_color_buffer_float","EXT_float_blend"]
}
```

* **DB migration（PostgreSQL/Prisma 伪码）**：

```sql
ALTER TABLE samples ADD COLUMN api text;
ALTER TABLE samples ADD COLUMN adapter_name text;
ALTER TABLE samples ADD COLUMN backend text;
ALTER TABLE samples ADD COLUMN browser_name text;
ALTER TABLE samples ADD COLUMN browser_version text;
ALTER TABLE samples ADD COLUMN os text;
ALTER TABLE samples ADD COLUMN wgpu_features jsonb;
ALTER TABLE samples ADD COLUMN wgpu_limits jsonb;
ALTER TABLE samples ADD COLUMN gl_extensions jsonb;
```

---

### 埋点与监控

* 事件：`graphics_api_default`（webgpu|webgl2）、`graphics_api_switch`、`graphics_api_fallback`（reason）、`env_submit_ok`/`env_submit_fail`。
* 指标：`webgpu_sessions_ratio`、`env_capture_success_rate`、`fallback_rate`。

---

### QA 用例

1. **Chrome Windows（NVIDIA/AMD）**：默认 WebGPU；手动切到 WebGL2；ANGLE 后端解析为 D3D12/D3D11。
2. **macOS Safari/Chrome（Apple GPU）**：默认 WebGPU；backend=Metal；adapterName 可能为空但不影响显示。
3. **Linux Chrome（Mesa/Vulkan）**：默认 WebGPU；backend 可能推断为 Vulkan；不可用信息保持空值。
4. **不支持 WebGPU 的旧浏览器**：默认 WebGL2；切换控件仍可见；测试流程不受阻。
5. **WebGPU 初始化异常**：模拟 `requestAdapter` 抛错 → 出现回退 Toast，之后能正常跑 WebGL2。

---

### 注意事项

* **隐私**：仅采集环境与渲染参数，绝不采集用户标识；所有字段可为 `null/undefined`。
* **健壮性**：所有信息读取必须包裹 try/catch；不可假设 `adapter.info` 一定存在。
* **可扩展性**：为后续“timestamp-query / shader-f16”等能力检测预留字段（已在类型中体现）。
