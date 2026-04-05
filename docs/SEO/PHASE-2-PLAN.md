# 📋 SEO优化 - 第二阶段计划

## 🎯 阶段目标
创建新页面以扩展关键词覆盖和内容深度

**预计时间：** 下周完成  
**优先级：** 中等

---

## 📄 新页面规划

### 1. 教程页面 `/how-to-use`

**目标关键词：**
- how to use volume shader
- how to make volume shader bm fast
- how to make volume shader no lag
- volume shader tutorial
- gpu benchmark guide

**页面结构：**
```
├── Hero Section
│   └── H1: "How to Use Volume Shader BM - Complete GPU Test Guide"
│
├── Quick Start (3 steps)
│   └── 1. Open Browser → 2. Click Start Test → 3. View Results
│
├── Detailed Tutorial Sections
│   ├── Understanding the Interface
│   ├── Choosing the Right Preset
│   ├── Adjusting Settings for Your GPU
│   ├── Reading Performance Metrics
│   └── Exporting and Sharing Results
│
├── Performance Optimization Guide
│   ├── How to Make Volume Shader Fast
│   ├── Reducing Lag on Low-End GPUs
│   ├── Mobile Device Tips
│   └── Browser Optimization
│
└── Troubleshooting FAQ
    ├── Why is my FPS low?
    ├── Browser compatibility issues
    └── WebGL errors and solutions
```

**内容长度：** 1500-2000字  
**图片需求：** 4-6张截图（界面标注）  
**Schema类型：** HowTo + Article

---

### 2. 设备兼容性页面 `/devices`

**目标关键词：**
- volume shader bm rtx 4090
- volume shader bm dimensity 9400
- volume shader test phone
- volume shader test mobile
- volume shader test pc
- gpu benchmark results

**页面结构：**
```
├── Hero Section
│   └── H1: "Volume Shader BM - GPU Performance by Device"
│
├── Desktop GPU Performance
│   ├── NVIDIA GeForce Series
│   │   ├── RTX 40 Series (4090, 4080, 4070...)
│   │   ├── RTX 30 Series
│   │   └── GTX 16 Series
│   ├── AMD Radeon Series
│   │   ├── RX 7000 Series
│   │   └── RX 6000 Series
│   └── Intel Arc Series
│
├── Mobile GPU Performance
│   ├── Snapdragon Series (8 Gen 3, 8 Gen 2...)
│   ├── MediaTek Dimensity (9400, 9300...)
│   ├── Apple A-Series (A17 Pro, A16...)
│   └── Mali GPU Series
│
├── Performance Tiers
│   ├── Ultra (60+ FPS on Very High)
│   ├── High (45+ FPS on High)
│   ├── Medium (30+ FPS on Balanced)
│   └── Low (30+ FPS on Ultra Low)
│
└── Recommended Settings Table
    └── [GPU Model] → [Preset] → [Expected FPS]
```

**内容长度：** 2000-2500字  
**数据需求：** 至少30个GPU的测试数据  
**Schema类型：** ItemList + Table

---

### 3. 结果对比页面 `/results` (可选)

**目标关键词：**
- volume shader bm results
- gpu benchmark comparison
- graphics card comparison
- volume shader leaderboard

**页面结构：**
```
├── Hero Section
│   └── H1: "Volume Shader BM Results & GPU Leaderboard"
│
├── Top Performers Leaderboard
│   └── [排名] [GPU型号] [FPS] [设置] [提交者]
│
├── Filter & Compare Tool
│   ├── Filter by GPU brand
│   ├── Filter by price range
│   └── Compare up to 3 GPUs
│
├── Community Submissions
│   └── 用户提交的benchmark结果
│
└── Submit Your Results (CTA)
```

**功能需求：** 需要数据库或JSON存储  
**优先级：** 低（第三阶段考虑）

---

## 🛠️ 技术实施计划

### 步骤1: 创建页面骨架
```bash
# 创建新路由
app/how-to-use/page.tsx
app/devices/page.tsx

# 创建专用组件
components/tutorial-section.tsx
components/device-performance-table.tsx
components/performance-tier-badge.tsx
```

### 步骤2: 编写SEO优化内容
- [ ] 教程页面完整内容 (1500字)
- [ ] 设备页面GPU数据收集
- [ ] 性能数据表格

### 步骤3: Schema标记
- [ ] HowTo Schema (教程页)
- [ ] ItemList Schema (设备页)
- [ ] Table Schema (性能表格)

### 步骤4: 内部链接
- [ ] 首页链接到新页面
- [ ] FAQ链接到教程
- [ ] GPU测试页链接到设备页

---

## 📊 关键词分布策略

### `/how-to-use` 关键词密度目标

| 关键词 | 目标密度 | 位置 |
|--------|---------|------|
| how to use volume shader | 1.5% | H1, H2, 正文 |
| volume shader tutorial | 1.0% | H2, 正文 |
| gpu benchmark guide | 0.8% | 正文 |
| make volume shader fast | 1.2% | H2, 优化章节 |

### `/devices` 关键词密度目标

| 关键词 | 目标密度 | 位置 |
|--------|---------|------|
| volume shader bm rtx 4090 | 0.8% | 表格, 正文 |
| gpu performance | 1.5% | H1, H2, 正文 |
| mobile gpu test | 1.0% | 移动GPU章节 |
| graphics card comparison | 0.8% | 正文 |

---

## 🎨 设计要求

### 教程页面
- ✅ 清晰的步骤编号
- ✅ 带标注的截图
- ✅ 代码示例框（如有）
- ✅ 进度指示器
- ✅ "返回测试"CTA按钮

### 设备页面
- ✅ 性能等级徽章（Ultra/High/Medium/Low）
- ✅ 可排序的数据表格
- ✅ 筛选器（品牌、价格、性能）
- ✅ 移动端响应式设计
- ✅ "测试我的GPU"CTA

---

## 📈 成功指标

### 第二阶段完成标准：

**内容指标：**
- [ ] 2个新页面上线
- [ ] 总内容量增加3500+字
- [ ] 30+个GPU数据条目
- [ ] 6+张优化的截图

**SEO指标：**
- [ ] 新页面被Google索引
- [ ] 长尾关键词覆盖+15个
- [ ] 内部链接密度提升30%
- [ ] Schema无错误

**用户指标：**
- [ ] 平均停留时间+45秒
- [ ] 跳出率-10%
- [ ] 页面浏览量+50%

---

## 🚀 实施时间表

### Week 1 (第二阶段第1周)
- **Day 1-2:** 创建 `/how-to-use` 页面骨架
- **Day 3-4:** 编写教程内容 + 截图制作
- **Day 5:** Schema集成 + 内部链接

### Week 2 (第二阶段第2周)  
- **Day 1-2:** 创建 `/devices` 页面
- **Day 3-4:** 收集GPU数据 + 性能表格
- **Day 5:** 测试 + 优化 + 部署

---

## 📝 内容大纲示例

### `/how-to-use` 详细大纲

```markdown
# How to Use Volume Shader BM - Complete GPU Benchmark Guide

## Introduction (150 words)
- What is Volume Shader BM
- Why benchmark your GPU
- Who should use this tool

## Quick Start Guide (300 words)
### Step 1: Access the Benchmark
- Open your browser (Chrome recommended)
- Navigate to the website
- Click "Start GPU Test"

### Step 2: Choose Your Preset
- Ultra Low for modest GPUs
- Balanced for mid-range cards
- Very High for enthusiast hardware

### Step 3: Run the Test
- Let it run for 30-60 seconds
- Watch the FPS counter stabilize
- Note your average FPS

## Understanding the Controls (400 words)
### Kernel Iterations
- What it controls
- Performance impact
- Recommended values

### Step Size
- Ray marching stride
- Quality vs speed tradeoff

### Resolution Scale
- Rendering resolution
- Memory impact

## Performance Optimization (500 words)
### How to Make Volume Shader Fast
1. Start with Ultra Low preset
2. Close background apps
3. Update GPU drivers
4. Enable hardware acceleration
5. Lower resolution scale
6. Reduce kernel iterations
7. Use recommended browser

### Mobile Optimization Tips
- Touch gesture controls
- Battery saving mode
- Cooling considerations

## Troubleshooting (300 words)
### Common Issues
- Low FPS on high-end GPU
- WebGL errors
- Browser compatibility
- Black screen issues

## Exporting Results (150 words)
- CSV export format
- Social sharing
- Comparing with others

## Conclusion & Next Steps (100 words)
- Understanding your results
- When to upgrade GPU
- Community resources
```

---

## 🔗 内部链接策略

### 从首页链接
```tsx
// app/page.tsx - Features Section
<Card>
  <h3>Need Help Getting Started?</h3>
  <p>Check out our comprehensive tutorial</p>
  <Link href="/how-to-use">
    How to Use Guide →
  </Link>
</Card>

<Card>
  <h3>Compare GPU Performance</h3>
  <p>See how different GPUs perform</p>
  <Link href="/devices">
    Device Performance →
  </Link>
</Card>
```

### 从FAQ链接
```tsx
// components/faq-section.tsx
<p>
  For detailed optimization steps, see our 
  <Link href="/how-to-use#optimization">
    complete optimization guide
  </Link>
</p>
```

### 从GPU测试页链接
```tsx
// app/gpu-test/page.tsx
<div className="help-link">
  Not sure which preset to use?
  <Link href="/how-to-use#choosing-preset">
    See our guide
  </Link>
</div>
```

---

## ✅ 准备清单

开始第二阶段前需要：
- [ ] 确认第一阶段所有指标达标
- [ ] 收集GPU性能测试数据
- [ ] 准备教程截图素材
- [ ] 设计页面线框图
- [ ] 确定内容撰写负责人

---

**文档版本：** 1.0  
**创建时间：** 2025-09-23  
**预计开始：** 第一阶段验证通过后