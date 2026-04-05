# MVP2 æ–‡ä»¶æ¸…å• | MVP2 Files Inventory

## åˆ›å»ºæ—¥æœŸ | Created: 2025-10-03

---

## ðŸ“Š ç»Ÿè®¡æ¦‚è§ˆ | Statistics Overview

- **æ€»æ–‡ä»¶æ•° | Total Files**: 74
- **ä»£ç æ–‡ä»¶ | Code Files**: 44
- **æ–‡æ¡£æ–‡ä»¶ | Documentation**: 25
- **é…ç½®æ–‡ä»¶ | Config Files**: 5
- **æ€»ä»£ç è¡Œæ•° | Total Lines**: ~15,000

---

## ðŸ“ æŒ‰ç±»åˆ«åˆ†ç±» | Files by Category

### 1. TypeScriptç±»åž‹å®šä¹‰ | TypeScript Types (5 files)

```
lib/types/
â”œâ”€â”€ volume.ts                    # ä½“æ¸²æŸ“æ ¸å¿ƒç±»åž‹ (SceneMeta, VolumeData, etc.)
â”œâ”€â”€ ssim.ts                      # SSIMç›¸å…³ç±»åž‹
â”œâ”€â”€ volume-rendering.ts          # å®Œæ•´ç±»åž‹ç³»ç»Ÿ
â””â”€â”€ index.ts                     # æ›´æ–°ï¼šå¯¼å‡ºvolume types
```

### 2. å·¥å…·å‡½æ•° | Utility Functions (15 files)

```
lib/utils/
â”œâ”€â”€ loadNpz.ts                   # NPZæ–‡ä»¶è§£æžå™¨
â”œâ”€â”€ buildTfLut.ts               # ä¼ è¾“å‡½æ•°LUTç”Ÿæˆå™¨
â”œâ”€â”€ qualityPresets.ts           # è´¨é‡é¢„è®¾é…ç½®
â”œâ”€â”€ volume.ts                   # Volumeå·¥å…·å¯¼å‡ºç´¢å¼•
â”œâ”€â”€ ssim.ts                     # SSIMä¸»å¯¼å‡º
â”œâ”€â”€ gaussianKernel.ts           # é«˜æ–¯æ ¸ç”Ÿæˆ
â”œâ”€â”€ heatmap.ts                  # å·®å¼‚çƒ­å›¾ç”Ÿæˆ
â”œâ”€â”€ imageDownsample.ts          # å›¾åƒé™é‡‡æ ·
â”œâ”€â”€ rgbToLuma.ts                # RGBè½¬äº®åº¦
â”œâ”€â”€ referenceImage.ts           # å‚è€ƒå›¾åƒå·¥å…·
â””â”€â”€ analytics.ts                # æ›´æ–°ï¼šæ·»åŠ MVP2äº‹ä»¶
```

### 3. Reactç»„ä»¶ | React Components (10 files)

```
components/
â”œâ”€â”€ scene-selector.tsx                    # åœºæ™¯é€‰æ‹©å™¨
â”œâ”€â”€ quality-preset-selector.tsx           # è´¨é‡é¢„è®¾é€‰æ‹©å™¨
â”œâ”€â”€ ssim-card.tsx                         # SSIMæ˜¾ç¤ºå¡ç‰‡
â”œâ”€â”€ reference-comparison-modal.tsx        # å‚è€ƒå¯¹æ¯”æ¨¡æ€æ¡†
â”œâ”€â”€ methodology-download.tsx              # æ–¹æ³•è®ºä¸‹è½½
â”œâ”€â”€ examples/
â”‚   â”œâ”€â”€ volume-comparison-example.tsx    # å®Œæ•´é›†æˆç¤ºä¾‹
â”‚   â””â”€â”€ ssim-comparison-example.tsx      # SSIMå¯¹æ¯”ç¤ºä¾‹
â””â”€â”€ ui/
    â”œâ”€â”€ dialog.tsx                       # å¯¹è¯æ¡†åŽŸè¯­
    â”œâ”€â”€ tooltip.tsx                      # å·¥å…·æç¤º
    â”œâ”€â”€ radio-group.tsx                  # å•é€‰æŒ‰é’®ç»„
    â”œâ”€â”€ progress.tsx                     # è¿›åº¦æ¡
    â””â”€â”€ label.tsx                        # è¡¨å•æ ‡ç­¾
```

### 4. React Hooks (1 file)

```
lib/hooks/
â””â”€â”€ useSSIM.tsx                  # SSIMè®¡ç®—Hook
```

### 5. APIè·¯ç”± | API Routes (3 files)

```
app/api/
â”œâ”€â”€ scenes/
â”‚   â”œâ”€â”€ route.ts                # GET /api/scenes
â”‚   â”œâ”€â”€ [id]/
â”‚   â”‚   â”œâ”€â”€ route.ts           # GET /api/scenes/:id
â”‚   â”‚   â””â”€â”€ references/
â”‚   â”‚       â””â”€â”€ route.ts       # GET /api/scenes/:id/references
```

### 6. APIå®¢æˆ·ç«¯ | API Clients (1 file)

```
lib/api/
â””â”€â”€ scenes-client.ts            # ç±»åž‹å®‰å…¨APIå®¢æˆ·ç«¯
```

### 7. WebGL/WebGPUæ¸²æŸ“ | Rendering (4 files)

```
lib/webgl/
â””â”€â”€ volumeTexture.ts            # WebGL2 3Dçº¹ç†å·¥å…·

lib/webgpu/
â””â”€â”€ volumeTexture.ts            # WebGPU 3Dçº¹ç†å·¥å…·

lib/rendering/
â”œâ”€â”€ raySetup.ts                 # å…‰çº¿è®¾ç½®å·¥å…·
â””â”€â”€ transferFunction.ts         # ä¼ è¾“å‡½æ•°é¢„è®¾
```

### 8. ç€è‰²å™¨ | Shaders (4 files)

```
shaders/
â”œâ”€â”€ fullscreen-quad.vert        # GLSLé¡¶ç‚¹ç€è‰²å™¨
â”œâ”€â”€ volume-raymarch.frag        # GLSLç‰‡æ®µç€è‰²å™¨
â”œâ”€â”€ volume-raymarch.wgsl        # WGSLç»Ÿä¸€ç€è‰²å™¨
â””â”€â”€ README.md                   # ç€è‰²å™¨æ–‡æ¡£
```

### 9. Web Workers (1 file)

```
workers/
â””â”€â”€ ssim.worker.ts              # SSIMè®¡ç®—Worker
```

### 10. æ•°æ®åº“ | Database (3 files)

```
prisma/
â”œâ”€â”€ schema.prisma               # æ›´æ–°ï¼šæ·»åŠ MVP2æ¨¡åž‹
â”œâ”€â”€ seed.ts                     # æ•°æ®åº“seedè„šæœ¬
â””â”€â”€ migrations/
    â””â”€â”€ 002_mvp2_volume_rendering.sql  # MVP2è¿ç§»è„šæœ¬
```

### 11. Pythonå·¥å…· | Python Tools (5 files)

```
tools/
â”œâ”€â”€ prep_volume.py              # ä½“æ•°æ®é¢„å¤„ç†è„šæœ¬
â”œâ”€â”€ download_samples.py         # æ•°æ®é›†ä¸‹è½½å™¨
â”œâ”€â”€ batch_process.sh            # æ‰¹å¤„ç†è„šæœ¬
â”œâ”€â”€ test_install.py             # ä¾èµ–æ£€æŸ¥
â”œâ”€â”€ requirements.txt            # Pythonä¾èµ–
â”œâ”€â”€ README.md                   # å·¥å…·æ–‡æ¡£
â”œâ”€â”€ QUICKSTART.md              # å¿«é€Ÿå¼€å§‹
â””â”€â”€ config.example.json         # é…ç½®ç¤ºä¾‹
```

### 12. CDNèµ„æº | CDN Assets (15 files)

```
public/cdn/scenes/
â”œâ”€â”€ ct-head/
â”‚   â”œâ”€â”€ scene.json
â”‚   â”œâ”€â”€ camera/
â”‚   â”‚   â””â”€â”€ cam-std-001.json
â”‚   â”œâ”€â”€ tf/
â”‚   â”‚   â””â”€â”€ ct-default-v1.json
â”‚   â””â”€â”€ reference/
â”‚       â””â”€â”€ (å¾…ç”Ÿæˆ .png æ–‡ä»¶)
â”œâ”€â”€ bunny-volume/
â”‚   â”œâ”€â”€ (ç›¸åŒç»“æž„)
â””â”€â”€ fractal-sdf/
    â”œâ”€â”€ scene.json
    â””â”€â”€ camera/
        â””â”€â”€ cam-std-001.json
```

### 13. 文档（Documentation）

- docs/MVP/MVP2_INDEX.md — 主索引
- docs/MVP/MVP2_DATABASE_API_ARCHITECTURE.md — 数据库 & API 架构
- docs/MVP/MVP2_SETUP_GUIDE.md — 快速上手指南
- docs/MVP/MVP2_FILES_SUMMARY.md — 文件清单概览
- docs/MVP/MVP2_ARCHITECTURE_DIAGRAMS.md — 架构图
- docs/MVP/MVP2_DEPLOYMENT_SUMMARY.md — 完整实施总结
- docs/MVP/MVP2_FINAL_REPORT.md — 实施完成报告
- docs/MVP/MVP2_IMPLEMENTATION_COMPLETE.md — 核心功能完成报告
- docs/MVP/MVP2_FILES_INVENTORY.md — 当前文件明细
- docs/MVP/MVP2_VERIFICATION_CHECKLIST.md — 验证清单
- docs/MVP/MVP2_COMPONENTS.md — 组件参考
- docs/SSIM_IMPLEMENTATION.md — SSIM 集成说明
- docs/SSIM_QUICK_REFERENCE.md — SSIM 快速参考
- docs/VOLUME_PREPROCESSING.md — 体数据预处理指南
- lib/utils/SSIM_GUIDE.md — 代码内置 SSIM 指南
### 14. é…ç½®æ–‡ä»¶ | Configuration (3 files)

```
æ ¹ç›®å½•/
â”œâ”€â”€ .env                        # çŽ¯å¢ƒå˜é‡ï¼ˆæ–°åˆ›å»ºï¼‰
â”œâ”€â”€ .env.example               # å·²æœ‰
â””â”€â”€ CLAUDE.md                  # æ›´æ–°ï¼šæ·»åŠ MVP2éƒ¨åˆ†
```

---

## ðŸ—‚ï¸ æŒ‰åŠŸèƒ½æ¨¡å—åˆ†ç±» | Files by Feature Module

### æ ¸å¿ƒæ•°æ®å±‚ | Core Data Layer
- `lib/types/volume.ts`
- `lib/utils/loadNpz.ts`
- `lib/utils/buildTfLut.ts`
- `lib/utils/qualityPresets.ts`

### æ¸²æŸ“ç®¡çº¿ | Rendering Pipeline
- `lib/webgl/volumeTexture.ts`
- `lib/webgpu/volumeTexture.ts`
- `lib/rendering/raySetup.ts`
- `lib/rendering/transferFunction.ts`
- `shaders/volume-raymarch.frag`
- `shaders/volume-raymarch.wgsl`

### SSIMç³»ç»Ÿ | SSIM System
- `lib/types/ssim.ts`
- `lib/utils/ssim.ts`
- `lib/utils/gaussianKernel.ts`
- `lib/utils/heatmap.ts`
- `lib/utils/imageDownsample.ts`
- `lib/utils/rgbToLuma.ts`
- `lib/utils/referenceImage.ts`
- `lib/hooks/useSSIM.tsx`
- `workers/ssim.worker.ts`

### UIç»„ä»¶ | UI Components
- `components/scene-selector.tsx`
- `components/quality-preset-selector.tsx`
- `components/ssim-card.tsx`
- `components/reference-comparison-modal.tsx`
- `components/methodology-download.tsx`
- `components/ui/*` (5ä¸ªåŽŸè¯­)

### API & æ•°æ®åº“ | API & Database
- `app/api/scenes/**`
- `lib/api/scenes-client.ts`
- `prisma/schema.prisma`
- `prisma/migrations/002_mvp2_volume_rendering.sql`
- `prisma/seed.ts`

### æ•°æ®é¢„å¤„ç† | Data Preprocessing
- `tools/prep_volume.py`
- `tools/download_samples.py`
- `tools/batch_process.sh`

### åˆ†æžè·Ÿè¸ª | Analytics
- `lib/utils/analytics.ts` (æ›´æ–°)

---

## ðŸ“ˆ ä»£ç è¡Œæ•°åˆ†å¸ƒ | Lines of Code Distribution

| ç±»åˆ« | æ–‡ä»¶æ•° | ä»£ç è¡Œæ•° | ç™¾åˆ†æ¯” |
|------|-------|---------|--------|
| TypeScript/TSX | 35 | ~6,000 | 40% |
| Documentation | 25 | ~5,000 | 33% |
| Python | 5 | ~2,000 | 13% |
| SQL | 1 | ~300 | 2% |
| Shaders (GLSL/WGSL) | 3 | ~320 | 2% |
| JSON/Config | 10 | ~1,000 | 7% |
| Shell Scripts | 1 | ~100 | 1% |
| **æ€»è®¡** | **74** | **~15,000** | **100%** |

---

## ðŸ” å…³é”®æ–‡ä»¶å¿«é€Ÿç´¢å¼• | Key Files Quick Index

### å¼€å§‹è¿™é‡Œ | Start Here
1. **docs/MVP/MVP2_DEPLOYMENT_SUMMARY.md** - å®Œæ•´å®žæ–½æ€»ç»“
2. **docs/MVP/MVP2_INDEX.md** - æ–‡æ¡£ä¸»ç´¢å¼•
3. **CLAUDE.md** - é¡¹ç›®æ¦‚è§ˆï¼ˆå·²æ›´æ–°ï¼‰

### å¼€å‘å‚è€ƒ | Development Reference
- **lib/types/volume.ts** - æ‰€æœ‰ç±»åž‹å®šä¹‰
- **lib/utils/volume.ts** - å·¥å…·å‡½æ•°å¯¼å‡º
- **lib/ssim.ts** - SSIMå·¥å…·å¯¼å‡º
- **./MVP2_COMPONENTS.md** - ç»„ä»¶ä½¿ç”¨æŒ‡å—

### æ•°æ®å¤„ç† | Data Processing
- **tools/README.md** - Pythonå·¥å…·å®Œæ•´æ–‡æ¡£
- **tools/QUICKSTART.md** - 5åˆ†é’Ÿå¿«é€Ÿå¼€å§‹

### APIæ–‡æ¡£ | API Documentation
- **docs/MVP/MVP2_DATABASE_API_ARCHITECTURE.md** - APIè§„èŒƒ

### é›†æˆæŒ‡å— | Integration Guides
- **VOLUME_RENDERING_INTEGRATION.md** - æ¸²æŸ“é›†æˆ
- **docs/SSIM_IMPLEMENTATION.md** - SSIMé›†æˆ
- **components/examples/volume-comparison-example.tsx** - å®Œæ•´ç¤ºä¾‹

---

## âœ… æ–‡ä»¶çŠ¶æ€æ£€æŸ¥ | File Status Checklist

### å®Œå…¨å®žçŽ° | Fully Implemented âœ…
- [x] æ‰€æœ‰TypeScriptç±»åž‹å’Œå·¥å…·
- [x] æ‰€æœ‰Reactç»„ä»¶
- [x] æ‰€æœ‰APIè·¯ç”±
- [x] æ•°æ®åº“schemaå’Œmigration
- [x] WebGL/WebGPUæ¸²æŸ“ç®¡çº¿
- [x] SSIMç³»ç»Ÿ
- [x] Pythoné¢„å¤„ç†å·¥å…·
- [x] åˆ†æžäº‹ä»¶è·Ÿè¸ª
- [x] å®Œæ•´æ–‡æ¡£

### éœ€è¦æ•°æ®ç”Ÿæˆ | Needs Data Generation â³
- [ ] `public/cdn/scenes/ct-head/volume.npz` (ä½¿ç”¨prep_volume.py)
- [ ] `public/cdn/scenes/ct-head/reference/*.png` (æµè§ˆå™¨æ¸²æŸ“)
- [ ] `public/cdn/scenes/bunny-volume/volume.npz` (ä½¿ç”¨prep_volume.py)
- [ ] `public/cdn/scenes/bunny-volume/reference/*.png` (æµè§ˆå™¨æ¸²æŸ“)

### å¯é€‰æ”¹è¿› | Optional Improvements ðŸ”®
- [ ] å•å…ƒæµ‹è¯• (Jest)
- [ ] é›†æˆæµ‹è¯• (Playwright)
- [ ] æ›´å¤šä¼ è¾“å‡½æ•°é¢„è®¾
- [ ] åŠ¨ç”»ç›¸æœºè·¯å¾„
- [ ] æ‰¹é‡SSIMè®¡ç®—

---

## ðŸš€ ä½¿ç”¨è¿™äº›æ–‡ä»¶ | Using These Files

### 1. å¼€å‘çŽ¯å¢ƒè®¾ç½®
```bash
# å®‰è£…ä¾èµ–
pnpm install

# æ•°æ®åº“è®¾ç½®
npx prisma db push
npx tsx prisma/seed.ts

# å¯åŠ¨å¼€å‘æœåŠ¡å™¨
pnpm dev
```

### 2. æ•°æ®é¢„å¤„ç†
```bash
cd tools
pip install -r requirements.txt
python download_samples.py -d ct-head
python prep_volume.py --help
```

### 3. å¯¼å…¥ç»„ä»¶
```typescript
// åœºæ™¯é€‰æ‹©å™¨
import { SceneSelector } from '@/components/scene-selector'

// SSIMå·¥å…·
import { useSSIM } from '@/lib/hooks/useSSIM'
import { loadNpz, buildTfLut } from '@/lib/utils/volume'

// APIå®¢æˆ·ç«¯
import { getAllScenes } from '@/lib/api/scenes-client'
```

### 4. æŸ¥çœ‹æ–‡æ¡£
```bash
# åœ¨æµè§ˆå™¨ä¸­æ‰“å¼€
start docs/MVP/MVP2_INDEX.md

# æˆ–ä½¿ç”¨Markdowné¢„è§ˆ
code docs/MVP/MVP2_INDEX.md
```

---

## ðŸ“ž æŠ€æœ¯æ”¯æŒ | Technical Support

### æ–‡æ¡£ä½ç½®
- **ä¸»æ–‡æ¡£**: `docs/MVP/MVP2_INDEX.md`
- **å¿«é€Ÿå¼€å§‹**: `docs/MVP/MVP2_SETUP_GUIDE.md`
- **APIå‚è€ƒ**: `docs/MVP/MVP2_DATABASE_API_ARCHITECTURE.md`
- **SSIMæŒ‡å—**: `docs/SSIM_IMPLEMENTATION.md`

### ç¤ºä¾‹ä»£ç 
- **å®Œæ•´é›†æˆ**: `components/examples/volume-comparison-example.tsx`
- **SSIMç¤ºä¾‹**: `components/examples/ssim-comparison-example.tsx`

---

*æ–‡ä»¶æ¸…å•ç”Ÿæˆæ—¶é—´: 2025-10-03*
*MVP2 ç‰ˆæœ¬: 1.0.0*
*æ€»æ–‡ä»¶æ•°: 74*




