## 需求2 交付包（公开体数据 + 参考渲染 + SSIM 误差｜详细实现 + 可落地代码骨架）

### 范围

* 引入至少 **2 套公开体数据**（示例：`CT-Head`, `Bunny-Volume`），形成 **标准化 Scene**。
* 为每个 Scene 提供 **参考渲染（Reference PNG）** 与 **方法学 JSON（camera/tf/params）**。
* 在结果页计算并展示 **SSIM**（对 Reference 的结构相似度），并支持查看 **参考图/差异热力**。
* UI：场景与画质预设选择，参数随预设联动；不开放用户上传。

### 非目标

* 本期不支持 Zarr/云端分块；体数据先走 NPZ/二进制打包。
* 不做体绘制高阶特性（预积分、阴影等）的大规模开关矩阵，仅保留与预设绑定的有限项。

---

### 用户故事 & 验收标准（Given/When/Then）

1. **可选公开体数据**

   * Given 我在首页打开测试，When 我打开 `Scene` 下拉，Then 我能选择 `Fractal-SDF | CT-Head | Bunny-Volume`，并能在 CT/Bunny 模式下正常运行测试并生成结果。
2. **显示 SSIM**

   * Given 我在 CT-Head 或 Bunny 模式完成 60s 测试，When 查看结果页，Then 我能看到 `SSIM`（0–1）与“查看参考图/差异图”入口；若分辨率/视角不匹配，SSIM 项置灰并给出原因。
3. **下载方法学 JSON**

   * Given 我在结果页点击“方法学”，When 打开弹窗，Then 我能下载 `camera.json` 与 `tf.json`，字段与官网说明一致，可直接用作复现实验。

---

### 资产与数据管线（离线预处理 → CDN）

**输入**：公开体数据（DICOM/NRRD/NIfTI/raw）
**输出**：`volume.npz`（或 `.bin + .json`）、`reference.png`、`scene.json`、`tf.json`、`camera.json`

**规范**

* 体素尺寸：保留原始 `voxel_dim=[nx,ny,nz]` 与 `voxel_spacing=[sx,sy,sz]`（毫米）。
* 量化：优先 `uint16`，也提供 `uint8` 降级版（用 `scale/offset` 线性映射）。
* 排列：`x fastest`（C-order），一维展开。
* NPZ 字段：

  * `data`（Uint16/Uint8）
  * `dim`（Int32[3]）
  * `spacing`（Float32[3]）
  * `scale`（Float32，值域重建：`value = raw * scale + offset`）
  * `offset`（Float32）

**示例预处理脚本（Python 伪码）**

```py
# tools/prep_volume.py
import numpy as np, imageio.v3 as iio
from pathlib import Path

def normalize_to_uint16(vol, lo=None, hi=None):
    lo = np.percentile(vol, 1) if lo is None else lo
    hi = np.percentile(vol, 99) if hi is None else hi
    vol = np.clip((vol - lo) / max(1e-6, hi - lo), 0, 1)
    return (vol * 65535).astype(np.uint16), 1.0/(hi-lo), -lo/(hi-lo)

# 读取任意体数据（举例 NIfTI/NRRD）
vol = iio.imread('ct_head.nrrd')  # (z,y,x) 或 (x,y,z) 视库而定
vol = np.asarray(vol).astype(np.float32)
vol16, scale, offset = normalize_to_uint16(vol)
np.savez('ct-head.npz', data=vol16, dim=np.array(vol16.shape[::-1], np.int32),
         spacing=np.array([1.0,1.0,1.5], np.float32), scale=np.float32(scale), offset=np.float32(offset))
```

**Reference 生成**（离线，可用本地 Chrome 以固定参数渲染并截图）

* camera：`cam-std-001`（固定 `eye/target/up/fov`）
* tf：`ct-default-v1`（固定 stops）
* 渲染参数：`step_size_ref=0.25*step_size_low`，`max_steps_ref=4x`，`early_exit=false`
* 产物：`reference.png`（1024×1024，sRGB），以及 `references` 表元数据记录。

**CDN 路径约定**

```
/cdn/scenes/ct-head/volume.npz
/cdn/scenes/ct-head/reference/cam-std-001_tf-v1.png
/cdn/scenes/ct-head/tf/ct-default-v1.json
/cdn/scenes/ct-head/camera/cam-std-001.json
```

---

### 前端实现（加载体数据 → 3D 纹理 → 渲染）

**类型定义**

```ts
export interface SceneMeta {
  id: 'ct-head'|'bunny-volume'|'fractal-sdf';
  name: string;
  type: 'volume'|'sdf';
  voxelDim?: [number,number,number];
  voxelSpacing?: [number,number,number];
  bitDepth?: 8|16;
  license?: string;
  licenseUrl?: string;
  assets: { npz?: string; referencePng?: string; tfJson: string; cameraJson: string; };
}

export interface TransferFunctionStop { value:number; color:string; alpha:number }
export interface TransferFunction { id:string; sceneId:string; stops:TransferFunctionStop[] }
export interface CameraPose { id:string; eye:[number,number,number]; target:[number,number,number]; up:[number,number,number]; fovDeg:number }
```

**体数据加载（NPZ）**

```ts
// utils/loadNpz.ts
import pako from 'pako';
export async function loadNpz(url:string){
  const buf = await (await fetch(url, { cache:'force-cache' })).arrayBuffer();
  // 轻量 NPZ 解析：可换用 npyjs/zip 库，这里仅示意
  const { data, dim, spacing, scale, offset } = await parseNpz(buf); // 返回 TypedArrays
  return { volume:data as Uint16Array, dim:dim as Int32Array, spacing, scale, offset };
}
```

**生成 1D TF LUT（256/1024）**

```ts
export function buildTfLut(tf:TransferFunction, size=256){
  const lut = new Uint8Array(size*4);
  // 线性插值 stops → RGBA
  // ... 省略插值实现（按 value∈[0,1]）
  return { lut, size };
}
```

**WebGL2：创建 3D 纹理**

```ts
export function createTexture3D(gl:WebGL2RenderingContext, dim:[number,number,number], data:Uint16Array){
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_3D, tex);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16UI, dim[0], dim[1], dim[2], 0, gl.RED_INTEGER, gl.UNSIGNED_SHORT, data);
  return tex;
}
```

**WebGPU：创建 3D 纹理**

```ts
export function createVolumeTexture(device:GPUDevice, dim:[number,number,number], data:Uint16Array){
  const texture = device.createTexture({
    size: { width: dim[0], height: dim[1], depthOrArrayLayers: dim[2] },
    format: 'r16uint',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
  });
  device.queue.writeTexture(
    { texture },
    data,
    { bytesPerRow: dim[0]*2, rowsPerImage: dim[1] },
    { width: dim[0], height: dim[1], depthOrArrayLayers: dim[2] }
  );
  return texture;
}
```

**着色器骨架**

* *WebGL2 (GLSL)*：

```glsl
// fs.glsl (片段着色器片段)
uniform highp usampler3D uVolume;
uniform mediump sampler2D uTfLut;
uniform vec3 uDim; // 体素维度
uniform vec3 uSpacing;
uniform float uStepSize;

vec4 sampleTF(float s){
  return texture(uTfLut, vec2(clamp(s,0.0,1.0), 0.5));
}

void main(){
  vec3 ro = ...; // 射线起点
  vec3 rd = ...; // 射线方向
  vec3 p = ro;
  vec4 acc = vec4(0.0);
  for(int i=0;i<1024;i++){
    // 归一化坐标→体素坐标
    vec3 uvw = p; // 省略坐标换算
    uint v = texture(uVolume, uvw).r;
    float s = float(v) / 65535.0; // 反量化
    vec4 col = sampleTF(s);
    // 前向合成 alpha 合并
    acc.rgb += (1.0 - acc.a) * col.a * col.rgb;
    acc.a   += (1.0 - acc.a) * col.a;
    if(acc.a>0.98) break;
    p += rd * uStepSize;
  }
  gl_FragColor = acc;
}
```

* *WebGPU (WGSL)*：

```wgsl
@group(0) @binding(0) var uVolume: texture_3d<u32>;
@group(0) @binding(1) var uTf: texture_2d<f32>;
@group(0) @binding(2) var uTfSampler: sampler;
struct Params{ stepSize:f32; };
@group(0) @binding(3) var<uniform> params: Params;

@fragment
fn fs_main(...) -> @location(0) vec4<f32> {
  var ro = ...; var rd = ...;
  var p = ro; var acc = vec4<f32>(0.0);
  for (var i=0; i<1024; i=i+1) {
    let uvw = p; // 略去换算
    let v = textureLoad(uVolume, vec3<i32>(uvw), 0).r;
    let s = f32(v) * (1.0/65535.0);
    let col = textureSample(uTf, uTfSampler, vec2(clamp(s,0.0,1.0), 0.5));
    acc.rgb += (1.0 - acc.a) * col.a * col.rgb;
    acc.a   += (1.0 - acc.a) * col.a;
    if (acc.a > 0.98) { break; }
    p += rd * params.stepSize;
  }
  return acc;
}
```

---

### 参考图与 SSIM（前端）

**质量预设映射**（统一表）

```
Low:    step=base,    maxSteps=512,  earlyExit=true
Medium: step=0.75*base, maxSteps=768,  earlyExit=true
High:   step=0.5*base, maxSteps=1024, earlyExit=true
Ref:    step=0.25*base, maxSteps=2048, earlyExit=false (离线)
```

**SSIM 计算（Web Worker）**

```ts
// workers/ssim.worker.ts
self.onmessage = (e:any)=>{
  const { a, b, width, height } = e.data; // Uint8ClampedArray, RGBA
  // 下采样到 <=512 边长
  const { aY, bY, w, h } = downsampleToLuma(a,b,width,height,512);
  const ssim = computeSSIM(aY, bY, w, h); // 经典公式，窗口11x11，Gaussian权重
  (self as any).postMessage({ ssim });
}
```

**差异热力图**：将 `|aY-bY|` 归一化后着色（Jet/Inferno），叠加在参考图上（50% 透明）。

**结果页集成**

* 若 `scene.type==='volume' && reference.png` 存在：

  1. 渲染结束 → 截取当前帧 `ImageData`；
  2. 与 `reference.png` 尺寸匹配则派发 Worker 计算 SSIM；
  3. UI 显示 `SSIM=0.xxx`，并允许“查看参考/差异”。

---

### 方法学 JSON（可下载）

**`camera.json`**

```json
{ "id":"cam-std-001", "eye":[0.7,0.6,1.2], "target":[0.0,0.0,0.0], "up":[0,1,0], "fovDeg":35 }
```

**`tf.json`**

```json
{ "id":"ct-default-v1", "sceneId":"ct-head", "stops":[
  {"value":0.00,"color":"#000000","alpha":0.00},
  {"value":0.30,"color":"#7f7f7f","alpha":0.20},
  {"value":0.60,"color":"#ffffff","alpha":0.90}
]}
```

**`scene.json`**

```json
{ "id":"ct-head","name":"CT Head","type":"volume",
  "voxelDim":[256,256,256],"voxelSpacing":[1.0,1.0,1.5],"bitDepth":16,
  "assets":{
    "npz":"/cdn/scenes/ct-head/volume.npz",
    "referencePng":"/cdn/scenes/ct-head/reference/cam-std-001_tf-v1.png",
    "tfJson":"/cdn/scenes/ct-head/tf/ct-default-v1.json",
    "cameraJson":"/cdn/scenes/ct-head/camera/cam-std-001.json"
  }
}
```

---

### API 与后端

* `GET /api/scenes` → `SceneMeta[]`
* `GET /api/scenes/:id` → `SceneMeta` + 默认 `tf` 与 `camera` 元数据
* `GET /cdn/.../volume.npz` → 静态资源（`cache-control: public, max-age=31536000, immutable`）
* `GET /cdn/.../reference/*.png` → 静态资源

**samples 表新增/沿用字段**（与需求1一致 + 新增）：

* `scene_id`, `tf_id`, `camera_id`, `seed`, `step_size`, `max_steps`, `dynamic_res`
* （体数据特有）`bit_depth`, `voxel_dim`, `voxel_spacing`, `scale`, `offset`
* `ssim`, `reference_id`

---

### 前端 UI/交互

* **Scene 下拉**：切换后自动加载 `scene.json` 与默认 `tf/camera`。
* **Quality 预设**：切换改变 `step_size/max_steps/early_exit`；显示只读提示“参考渲染以更高质量离线生成”。
* **参考对比弹窗**：左右并列（当前图 vs 参考图），底部开关“显示差异热力”。
* **不可计算 SSIM 的情况**：分辨率或相机不匹配 → SSIM 卡片置灰并提示“请使用标准分辨率/相机（可在方法学页下载）”。

---

### 埋点与指标

* `scene_select`（sceneId）
* `volume_loaded`（bytes, ms）
* `ssim_ok`（value） / `ssim_skipped`（reason）
* `method_json_download`（type: camera|tf）

---

### QA 用例

1. **加载体数据成功**：CT-Head 体积 256³，NPZ 解包 < 1s（桌面）；失败时给出“资源加载失败”并允许重试。
2. **SSIM 正常**：在 1024² 标准分辨率 + 标准相机下显示 SSIM 值，并可打开差异热力。
3. **SSIM 置灰**：分辨率非标准或用户旋转相机 → SSIM 置灰且提供指向“重置为标准相机”的按钮。
4. **性能回退**：低端设备帧时 >80ms 连续 N 帧 → 自动提示“降级为 Low 预设”。
5. **CDN 缓存**：二次访问 `volume.npz` 命中强缓存；`/api/scenes` 走短缓存（60s）。

---

### 风险与缓解

* **NPZ 体积较大**：提供 `uint8` 低配包；支持分块断点（后续 Zarr）。
* **不同浏览器 3D 纹理兼容性**：WebGL2 使用 `R16UI` + `usampler3D`；不支持时降级 `R8`。
* **SSIM 计算耗时**：放入 Web Worker；大图先下采样到 512 边长，再计算。
* **参考渲染一致性**：Reference 只作为“高质量静态基准”，不与设备性能直接对比；方法学 JSON 固定，避免歧义。

---

### 任务拆解（Jira 颗粒度）

1. **[FE] Scene Registry 与加载器**（/api/scenes, SceneMeta 缓存）
2. **[FE] NPZ 解析器与 3D 纹理创建（GL+WGPU）**
3. **[FE] TF LUT 生成与绑定**（256/1024 尺度）
4. **[FE] 体渲染管线接入（GLSL/WGSL）**
5. **[FE] SSIM Worker 与差异热力 UI**
6. **[BE] scenes/references 表与 `/api/scenes`**
7. **[OPS] 数据预处理脚本与 Reference 离线导出**
8. **[FE] 方法学 JSON 下载与校验**
9. **[QA] 兼容性矩阵 + 性能阈值验证**

---

### 验收清单（DoD）

* `Scene` 可切换至 CT-Head/Bunny 并成功加载体数据；
* 标准相机分辨率下可计算并展示 `SSIM`（有数值），差异热力可视；
* 结果样本写入包含 `scene_id/tf_id/camera_id/step_size/max_steps/ssim/reference_id`；
* 方法学 JSON 可下载；
* 回归：与需求1信息条/CSV 字段共存且不冲突。
