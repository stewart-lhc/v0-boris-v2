# 这次 PSI 报告的要害

* **Core Web Vitals：未通过**，最大短板是 **INP（交互到下一帧）**。移动端 28 天实测 **INP P75 ≈ 2,429 ms**（目标 ≤200 ms），远超阈值；**CLS=0** 很好；**LCP≈2.1 s** 基本合格；**TTFB≈0.7 s** 尚可还有余地。([PageSpeed Insights][1])
* 谷歌对 INP 的目标：**P75 ≤200 ms**；>500 ms 视为差。([web.dev][2])

> 结论：你的网站在“加载速度”（LCP/TTFB）上问题不大，**主要卡在交互响应**——典型成因是主线程长任务、繁重 JS/第三方脚本、或 WebGL 初始化/渲染与 UI 争用主线程。

---

# 优先级整改清单（先 INP，后 LCP/TTFB）

## A. 直指 INP 的“当天可改”项（优先级🔥）

1. **把重活挪出主线程**

   * 将体素/体渲染前的 CPU 计算、数据准备、统计等放到 **Web Worker**；WebGL 侧尽量用 **OffscreenCanvas** 在 worker 中渲染：

     ```js
     // main.js
     const worker = new Worker('/vsb-worker.js',{type:'module'});
     const canvas = document.querySelector('#vsb');
     const off = canvas.transferControlToOffscreen();
     worker.postMessage({canvas: off, width: innerWidth, height: innerHeight}, [off]);
     ```

     *（Chrome/Edge 支持度好；若需要回退，初始化时降级到主线程但降低分辨率/步进。）*

2. **延后重型初始化（避免点一下就“假死”）**

   * “开始测试”按钮只做轻量反馈（状态变更 + loading），真正初始化/编译着色器在 `requestIdleCallback` 或分帧任务中执行；任何 >50 ms 的计算都拆块：

     ```js
     // 把重计算分帧执行，避免长任务阻塞下一帧绘制
     async function chunked(fn, {chunk=3, yieldMs=0}={}) {
       let i=0; while(i<1e5){ fn(i, i+chunk); i+=chunk; 
         await new Promise(r => setTimeout(r, yieldMs)); }
     }
     ```
   * **事件处理**保持即时可画：先 `setState` / `classList` 给视觉反馈→再异步做重任务。

3. **消灭主线程长任务（Long Tasks）**

   * 把第三方统计/热力图/聊天小挂件**延后到 `load` 后**再注入；能上 **Partytown** 的放到 worker。
   * 滚动/指针事件一律 `passive: true` + 节流（`requestAnimationFrame` 或 `setTimeout` 16–50 ms）。
   * 运行时删掉未用 polyfill/库（看 bundle 分析与 Coverage）。

4. **用 RUM 抓“真正在拖 INP 的元素/脚本”**（很关键）

   * 先上 `web-vitals` 的 **attribution** 版本，把 INP 归因（触发元素、最长任务、相关脚本）打到日志/GA4：

     ```html
     <script type="module">
       import {onINP} from 'https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.js?module';
       onINP((v) => navigator.sendBeacon('/rum', JSON.stringify(v)));
     </script>
     ```
   * 这样你能看到“哪个按钮/脚本/长任务”坏事做尽，便于定向下刀。([web.dev][3])

5. **交互期间降低渲染负载（自适应降质）**

   * 交互开始→降低 `ray marching` 步进/分辨率；交互结束 300 ms 后再恢复。
   * 动画只在 `document.visibilityState==='visible'` 时跑；后台页停更帧。

## B. LCP/TTFB 的“顺手优化”项（中优）

1. **确保首屏主元素优先级**

   * 如果首屏是图像：`<img fetchpriority="high" decoding="async" loading="eager">`；若是 `<canvas>` 作为首屏视觉，确保 **CSS/JS 关键路径极简**、`rel=preconnect` 到字体/CDN/分析域名，避免渲染前的 DNS/TLS 抖动：

     ```html
     <link rel="preconnect" href="https://static.volumeshader.dev" crossorigin>
     ```
2. **字体策略**：可变或 woff2；`font-display: swap`；首屏只加载 1–2 个字重。
3. **服务器侧**：静态文件 **Brotli**、HTTP/2 或 HTTP/3；把首页/How-to 等做 **Edge 缓存**，目标 **TTFB < 500 ms**（你当前 P75 ≈0.7–0.9 s）。([PageSpeed Insights][1])

## C. WebGL/体渲染页面的专项最佳实践（中高优）

* **编译与链接着色器**：提前并行（多个 program 分批），失败快速回退到低配 preset。
* **纹理/体数据加载**：流式/分块上传，优先小体素；大数据用 `compressed textures`。
* **渲染管线**：使用 **单一 rAF 驱动**，把一帧内的 CPU 逻辑预算控制在 ~4–6 ms；其余工作延后。
* **UI 框架**：如果用 React/Vue，把测试画布组件**隔离**（`pointer-events` 与重排隔离），UI 更新通过消息通道进入渲染器，避免频繁 Reconcile 卡主线程。
* **CSS**：长页面区块加 `content-visibility: auto;`，减少首屏以外布局/绘制。

---

# 落地计划（建议这样推进）

**第 0–2 天（验证阶段）**

1. 上 `web-vitals` RUM 归因，收集一两天真实 INP 样本。
2. 关第三方脚本 A/B（先延后注入），观察 INP P75 变化。
3. 把“开始测试”的重初始化改成“轻反馈 + 分帧初始化”。

> 目标：把 **INP P75 从 2.4 s 拉到 <800 ms**（先止血）。([PageSpeed Insights][1])

**第 3–10 天（结构化治理）**

* Worker + OffscreenCanvas 改造，主线程只处理 UI 与输入；
* 按 RUM 归因清单逐个消灭长任务（代码分拆、节流、按需加载）；
* 首屏关键路径瘦身 + 服务器缓存/压缩细化。

> 目标：**INP P75 ≤200–300 ms**、**TTFB P75 <500 ms**、**LCP P75 ≈1.8–2.0 s**，CWV 通过。

---

## 你这次报告里的关键数值（便于和后续复测对比）

* **移动端（URL 级）**：LCP ≈ **2.1 s**、**INP ≈ 2,429 ms**、CLS = **0**、TTFB ≈ **0.7 s**（采样期 2025-09-06 → 2025-10-03）。([PageSpeed Insights][1])

---

如果你愿意，我可以直接基于你当前代码栈出一版**最小改动 PR 列表**（标注文件/行号 + 验收标准），从“Start Test”交互与第三方脚本开始下刀。

[1]: https://pagespeed.web.dev/analysis/https-www-volumeshader-dev/4r7wbw8nqe?form_factor=mobile&hl=en&utm_source=search_console "PageSpeed Insights"
[2]: https://web.dev/articles/optimize-inp?utm_source=chatgpt.com "Optimize Interaction to Next Paint | Articles"
[3]: https://web.dev/articles/vitals-measurement-getting-started?utm_source=chatgpt.com "Getting started with measuring Web Vitals | Articles"
