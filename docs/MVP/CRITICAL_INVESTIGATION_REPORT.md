# CRITICAL INVESTIGATION REPORT: MVP2 Volume Rendering Integration Gap

**Date**: 2025-10-04
**Issue**: All 3 scenes (CT-HEAD, BUNNY-VOLUME, FRACTAL-SDF) render THE SAME IMAGE
**Status**: ðŸ”´ **VOLUME RENDERING NOT INTEGRATED INTO RENDERING PIPELINE**

---

## Executive Summary

**FINDING**: MVP2 volume rendering is **NOT integrated** despite extensive documentation claiming it's complete. The rendering code in `gpu-test/page.tsx` **ONLY uses the legacy fractal SDF shader** for all scenes. Volume rendering shaders and utilities exist as isolated code but are never invoked.

**Evidence**:
- âœ… Volume data loading works (NPZ files load correctly)
- âœ… Volume shaders exist (`volume-raymarch.frag`, `volume-raymarch.wgsl`)
- âœ… 3D texture utilities exist (`createTexture3D`)
- âŒ **Volume shaders are NEVER compiled or used**
- âŒ **No conditional rendering based on scene type**
- âŒ **Fractal shader is hardcoded for all scenes**

---

## Critical Code Analysis

### 1. Current Rendering Logic (Lines 344-512, 544-780)

**Location**: `app/[locale]/gpu-test/page.tsx`

#### What Actually Happens:
```typescript
// Line 58: Volume texture utility imported but NEVER USED
import { createTexture3D } from "@/lib/webgl/volumeTexture"

// Lines 354-512: renderSingleFrame() - Uses ONLY fractal shader
const renderSingleFrame = () => {
  // Lines 365-395: HARDCODED fractal vertex shader
  const VSHADER_SOURCE = `...`

  // Lines 377-395: HARDCODED fractal kernel generator
  const generateKernel = (iterations: number) => `...` // Fractal SDF

  // Lines 397-466: HARDCODED fractal fragment shader
  const FSHADER_SOURCE = `...` + generateKernel(kernelIterations)

  // Compiles fractal shader EVERY TIME
  // NO CHECK FOR SCENE TYPE
  // NO VOLUME SHADER PATH
}

// Lines 544-780: startBenchmark() - IDENTICAL to renderSingleFrame
// Same hardcoded fractal shader for all scenes
```

#### What's Missing:
```typescript
// THIS CODE DOES NOT EXIST ANYWHERE:

if (currentScene?.type === 'volume') {
  // Volume rendering path
  const volumeShader = loadVolumeShader() // âŒ Missing
  const volumeTexture = createTexture3D(gl, volumeData.dim, volumeData.data) // âŒ Missing
  const tfTexture = createTransferFunctionTexture(gl, tfLut, 256) // âŒ Missing
  renderVolumeScene(volumeTexture, tfTexture) // âŒ Missing
} else {
  // SDF rendering path (current code)
  renderFractalScene()
}
```

### 2. Scene Selection Logic (Lines 180-194)

**What Works**:
```typescript
// Lines 180-194: Scene loading works correctly
useEffect(() => {
  const scene = SCENES.find(s => s.id === selectedSceneId)
  setCurrentScene(scene)

  if (scene.type === 'volume' && scene.assets.npz) {
    loadVolumeData(scene.assets.npz) // âœ… This works!
  } else {
    setVolumeData(null)
  }
}, [selectedSceneId, loadVolumeData])
```

**What's Broken**:
```typescript
// volumeData is loaded into state...
// BUT IT'S NEVER USED IN RENDERING
// The fractal shader doesn't care about volumeData
```

### 3. Shader Files Verification

**Volume Shaders Exist But Are Orphaned**:

```glsl
// shaders/volume-raymarch.frag (144 lines, complete implementation)
#version 300 es
uniform highp usampler3D uVolume;      // âŒ Never bound
uniform sampler2D uTfLut;              // âŒ Never bound
uniform vec3 uDim;                     // âŒ Never set
// ... full ray marching implementation
```

```wgsl
// shaders/volume-raymarch.wgsl (165 lines, complete implementation)
@group(0) @binding(0) var volumeTexture: texture_3d<u32>;
@group(0) @binding(1) var tfLut: texture_2d<f32>;
// ... full ray marching implementation
```

**Fractal Shader (In Use)**:
```glsl
// Embedded inline in page.tsx (lines 365-466)
float kernal(vec3 ver) {
  vec3 a = ver;
  for(int i = 0; i < ${iterations}; i++) {
    // Mandelbulb fractal math
  }
}
```

### 4. Imports Analysis

**Imports Declared**:
```typescript
// Line 58: Imported but NEVER CALLED
import { createTexture3D } from "@/lib/webgl/volumeTexture"

// Line 57: Imported but NEVER CALLED
import { buildTfLut } from "@/lib/utils/buildTfLut"

// Line 56: Used only for data loading (works)
import { loadNpz } from "@/lib/utils/loadNpz"
```

**Missing Imports**:
```typescript
// NO volume shader files imported
// NO shader loading utility
// NO transfer function texture creation
```

---

## Data Flow Trace

```
User selects "CT-HEAD" scene
  â†“
âœ… SceneSelector updates selectedSceneId = "ct-head"
  â†“
âœ… useEffect detects scene change
  â†“
âœ… loadVolumeData() fetches /cdn/scenes/ct-head/volume.npz
  â†“
âœ… NPZ parsed: {volume: Uint16Array, dim: [256,256,256], spacing: [1,1,2]}
  â†“
âœ… setVolumeData({data: Uint16Array, dim: [256,256,256], ...})
  â†“
âŒ User clicks "Start Benchmark"
  â†“
âŒ startBenchmark() ignores volumeData completely
  â†“
âŒ Compiles hardcoded fractal shader
  â†“
âŒ Renders fractal (same as FRACTAL-SDF scene)
  â†“
âŒ Result: All scenes look identical
```

---

## MVP2 Components That Work vs Don't Work

### âœ… Working Components (Data Layer)
1. **Scene Metadata**: `SCENES` array correctly defines 3 scenes
2. **Scene Selection**: `SceneSelector` component works
3. **NPZ Loading**: `loadNpz()` successfully parses volume files
4. **Volume State**: `volumeData` state correctly stores loaded data
5. **Quality Presets**: `QualityPresetSelector` UI works
6. **SSIM Components**: `SSIMCard`, `ReferenceComparisonModal` exist (not tested)

### âŒ Broken Components (Rendering Layer)
1. **Volume Shader Loading**: Not implemented
2. **3D Texture Creation**: `createTexture3D()` never called
3. **Transfer Function Texture**: Never created
4. **Shader Compilation**: Only fractal shader compiled
5. **Uniform Binding**: Volume uniforms never set
6. **Scene Type Dispatch**: No conditional rendering
7. **WebGPU Volume Path**: Not implemented

---

## Gap Analysis: Expected vs Actual

### Expected Implementation (Per Documentation)

```typescript
// From removed IMPLEMENTATION_SUMMARY.md (deprecated):
const volumeTexture = createTexture3D(gl, volumeData.dim, volumeData.volume);
const tfLut = buildTfLut(transferFunction);
const tfTexture = createTransferFunctionTexture(gl, tfLut, 256);

// Compile volume shader
const volumeProgram = compileVolumeShader(gl, VOLUME_VERTEX_SRC, VOLUME_FRAGMENT_SRC);

// Bind textures
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_3D, volumeTexture);
gl.uniform1i(uVolumeLoc, 0);

// Set uniforms
gl.uniform3fv(uDimLoc, volumeData.dim);
gl.uniform3fv(uSpacingLoc, volumeData.spacing);
gl.uniform1f(uStepSizeLoc, qualityPreset.stepSize);
```

### Actual Implementation

```typescript
// NONE OF THE ABOVE EXISTS IN page.tsx
// Only fractal shader hardcoded in renderSingleFrame() and startBenchmark()
```

---

## Root Cause

**The rendering pipeline was never updated to support multiple scene types.**

1. **Original Code**: Fractal SDF shader hardcoded
2. **MVP2 Development**:
   - Created volume utilities (âœ…)
   - Created volume shaders (âœ…)
   - Created data loading (âœ…)
   - **FORGOT to integrate into rendering loop** (âŒ)
3. **Result**: All infrastructure exists but rendering code unchanged

---

## Evidence Summary

| Component | Status | Evidence |
|-----------|--------|----------|
| Volume NPZ Loading | âœ… Working | `loadVolumeData()` lines 148-177 |
| Volume State Management | âœ… Working | `volumeData` state lines 116-123 |
| Scene Type Detection | âœ… Working | `currentScene.type === 'volume'` lines 189, 997, 1189, 1201, 1394 |
| Volume Shader Files | âœ… Exist | `shaders/volume-raymarch.{frag,wgsl}` |
| 3D Texture Utilities | âœ… Exist | `lib/webgl/volumeTexture.ts` |
| **Volume Shader Usage** | âŒ **Missing** | **NOT FOUND in page.tsx** |
| **Texture Creation Call** | âŒ **Missing** | **createTexture3D() never called** |
| **Conditional Rendering** | âŒ **Missing** | **No if/else for scene type** |
| **Shader Loading** | âŒ **Missing** | **No volume shader import** |

---

## Fix Requirements

To actually enable volume rendering, the following MUST be implemented:

### 1. Shader Loading
```typescript
// Import shader sources
import volumeVertexSrc from '@/shaders/volume-raymarch.vert';
import volumeFragmentSrc from '@/shaders/volume-raymarch.frag';
```

### 2. Conditional Shader Compilation
```typescript
const initializeShaders = () => {
  if (currentScene?.type === 'volume') {
    shaderProgramRef.current = compileVolumeShader(gl, volumeVertexSrc, volumeFragmentSrc);
  } else {
    shaderProgramRef.current = compileFractalShader(gl, fractalVertSrc, fractalFragSrc);
  }
};
```

### 3. Volume Texture Creation
```typescript
if (volumeData && currentScene?.type === 'volume') {
  const volumeTexture = createTexture3D(gl, volumeData.dim, volumeData.data);
  const tfLut = buildTfLut(currentScene.transferFunction);
  const tfTexture = createTransferFunctionTexture(gl, tfLut, 256);

  // Store in refs for cleanup
  volumeTextureRef.current = volumeTexture;
  tfTextureRef.current = tfTexture;
}
```

### 4. Uniform Binding
```typescript
const setVolumeUniforms = () => {
  gl.uniform1i(uVolumeLoc, 0); // Texture unit 0
  gl.uniform1i(uTfLutLoc, 1);  // Texture unit 1
  gl.uniform3fv(uDimLoc, volumeData.dim);
  gl.uniform3fv(uSpacingLoc, volumeData.spacing);
  gl.uniform1f(uStepSizeLoc, qualityConfig.stepSize);
  gl.uniform1i(uMaxStepsLoc, qualityConfig.maxSteps);
  // ... camera uniforms
};
```

### 5. Render Loop Dispatch
```typescript
const render = () => {
  if (currentScene?.type === 'volume') {
    renderVolumeFrame();
  } else {
    renderFractalFrame();
  }
  animationIdRef.current = requestAnimationFrame(render);
};
```

---

## Impact Assessment

### User Experience
- **Severity**: CRITICAL
- **Issue**: Users selecting different scenes see no difference
- **Expectation**: CT-HEAD should show medical scan, Bunny should show bunny shape
- **Reality**: All scenes show identical fractal

### Documentation Accuracy
- **Severity**: HIGH
- **Issue**: All MVP2 docs claim volume rendering is complete and deployed
- **Reality**: Volume rendering is 0% integrated into actual rendering code
- **Files with False Claims**:
  - `docs/MVP/MVP2_DEPLOYMENT_SUMMARY.md`
  - `docs/MVP/MVP2_FINAL_REPORT.md`
  - `docs/MVP/MVP2_IMPLEMENTATION_COMPLETE.md`
  - (removed) IMPLEMENTATION_SUMMARY.md

### Code Quality
- **Severity**: MEDIUM
- **Issue**: Dead code (unused imports, unused utilities)
- **Impact**: Technical debt, misleading codebase

---

## Recommendations

### Immediate Actions
1. **Update documentation** to reflect actual state (volume rendering NOT integrated)
2. **Create integration task list** with proper TODO tracking
3. **Estimate integration effort** (likely 4-8 hours for full implementation)

### Implementation Priority
1. **Phase 1**: WebGL2 volume rendering for volume scenes
2. **Phase 2**: Keep fractal shader for SDF scenes
3. **Phase 3**: WebGPU volume rendering path
4. **Phase 4**: SSIM integration (depends on actual rendering)

### Testing Requirements
1. Verify CT-HEAD renders medical scan (not fractal)
2. Verify Bunny-Volume renders bunny shape
3. Verify FRACTAL-SDF still renders fractal
4. Verify scene switching updates visuals
5. Verify quality presets affect volume rendering

---

## Conclusion

**The MVP2 volume rendering system is a facade.** All the infrastructure exists (data loading, shaders, utilities, UI components) but the critical integration pointâ€”actually using these components in the render loopâ€”was never implemented. The `gpu-test/page.tsx` file still uses 100% of the original fractal SDF rendering code with zero modifications for volume scenes.

**Fix Complexity**: Medium (all pieces exist, just need wiring)
**Fix Duration**: 4-8 hours
**Risk**: Low (can keep fractal as fallback)

**Next Step**: Create detailed implementation plan for rendering pipeline integration.

