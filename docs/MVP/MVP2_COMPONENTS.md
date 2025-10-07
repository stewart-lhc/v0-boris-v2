# MVP2 Volume Rendering Quality Comparison Components

This directory contains React UI components for implementing the Volume Rendering quality comparison feature as specified in MVP2_PRD.md.

## Component Overview

### 1. SceneSelector (`components/scene-selector.tsx`)
Dropdown selector for choosing between different volume rendering scenes.

**Features:**
- Support for Fractal-SDF, CT-Head, and Bunny-Volume scenes
- Auto-loads scene configuration (transfer function + camera) on change
- Loading state indicator during data fetch
- Type-safe scene metadata

**Usage:**
```tsx
<SceneSelector
  value={sceneId}
  onValueChange={setSceneId}
  onSceneLoad={(scene, tf, camera) => {
    // Handle loaded scene data
  }}
/>
```

**Props:**
- `value: string` - Current selected scene ID
- `onValueChange: (sceneId: string) => void` - Callback when selection changes
- `onSceneLoad?: (scene, tf, camera) => void` - Callback when scene data loads
- `className?: string` - Optional styling

### 2. QualityPresetSelector (`components/quality-preset-selector.tsx`)
Radio group for selecting rendering quality presets.

**Features:**
- Three presets: Low, Medium, High
- Displays read-only reference quality hint
- Auto-updates stepSize/maxSteps/earlyExit parameters
- Visual indicator for current preset

**Usage:**
```tsx
<QualityPresetSelector
  value={preset}
  onValueChange={(preset, config) => {
    // Apply config to renderer
  }}
/>
```

**Quality Presets:**
- **Low**: `step=1.0x, maxSteps=512, earlyExit=true`
- **Medium**: `step=0.75x, maxSteps=768, earlyExit=true`
- **High**: `step=0.5x, maxSteps=1024, earlyExit=true`
- **Reference** (offline): `step=0.25x, maxSteps=2048, earlyExit=false`

**Props:**
- `value: QualityPreset` - Current preset ('low' | 'medium' | 'high')
- `onValueChange: (preset, config) => void` - Callback with new config
- `className?: string` - Optional styling

### 3. SSIMCard (`components/ssim-card.tsx`)
Display card for SSIM (Structural Similarity Index) value and comparison tools.

**Features:**
- SSIM value display (0-1) with progress bar
- Quality badge (Excellent/Good/Fair/Poor)
- Conditional rendering based on validity
- Disabled state with tooltip when conditions not met
- "View Reference/Difference" button

**Usage:**
```tsx
<SSIMCard
  ssim={0.9234}
  isValid={true}
  onViewComparison={() => setModalOpen(true)}
/>

{/* Disabled state */}
<SSIMCard
  ssim={null}
  isValid={false}
  invalidReason="Resolution mismatch"
/>
```

**Props:**
- `ssim: number | null` - SSIM value (0-1)
- `isValid: boolean` - Whether SSIM can be calculated
- `invalidReason?: string` - Reason for disabled state
- `onViewComparison?: () => void` - Callback for view button
- `className?: string` - Optional styling

### 4. ReferenceComparisonModal (`components/reference-comparison-modal.tsx`)
Modal dialog for side-by-side render comparison with difference heatmap.

**Features:**
- Side-by-side layout (current vs reference)
- Toggle button for difference heatmap overlay
- Heatmap displayed at 50% opacity
- Responsive design (stacks on mobile)
- SSIM badge in header

**Usage:**
```tsx
<ReferenceComparisonModal
  open={isOpen}
  onOpenChange={setIsOpen}
  currentImageUrl={currentRenderDataUrl}
  referenceImageUrl={referenceImageUrl}
  heatmapImageUrl={heatmapDataUrl}
  ssim={0.9234}
/>
```

**Props:**
- `open: boolean` - Modal open state
- `onOpenChange: (open: boolean) => void` - Callback for state change
- `currentImageUrl: string` - Data URL of current render
- `referenceImageUrl: string` - URL of reference image
- `heatmapImageUrl?: string` - Optional heatmap overlay URL
- `ssim?: number` - Optional SSIM value to display
- `className?: string` - Optional styling

### 5. MethodologyDownload (`components/methodology-download.tsx`)
Card with download buttons for methodology JSON files.

**Features:**
- Download camera.json and tf.json
- Pretty-printed JSON (2 spaces)
- Timestamped filenames: `{sceneId}-{type}-{timestamp}.json`
- Disabled state when data unavailable

**Usage:**
```tsx
<MethodologyDownload
  camera={cameraPose}
  transferFunction={transferFunction}
  sceneId="ct-head"
/>
```

**Props:**
- `camera: CameraPose | null` - Camera configuration
- `transferFunction: TransferFunction | null` - Transfer function config
- `sceneId: string` - Scene identifier for filename
- `className?: string` - Optional styling

## UI Primitives Added

The following shadcn/ui primitives were added to support these components:

- **Dialog** (`components/ui/dialog.tsx`) - Modal dialogs
- **Tooltip** (`components/ui/tooltip.tsx`) - Contextual tooltips
- **RadioGroup** (`components/ui/radio-group.tsx`) - Radio button groups
- **Progress** (`components/ui/progress.tsx`) - Progress bars
- **Label** (`components/ui/label.tsx`) - Form labels

All primitives follow the project's New York style and dark theme.

## Type Definitions

### SceneMeta
```typescript
interface SceneMeta {
  id: 'fractal-sdf' | 'ct-head' | 'bunny-volume'
  name: string
  type: 'volume' | 'sdf'
  voxelDim?: [number, number, number]
  voxelSpacing?: [number, number, number]
  bitDepth?: 8 | 16
  license?: string
  licenseUrl?: string
  assets: {
    npz?: string
    referencePng?: string
    tfJson: string
    cameraJson: string
  }
}
```

### TransferFunction
```typescript
interface TransferFunctionStop {
  value: number
  color: string
  alpha: number
}

interface TransferFunction {
  id: string
  sceneId: string
  stops: TransferFunctionStop[]
}
```

### CameraPose
```typescript
interface CameraPose {
  id: string
  eye: [number, number, number]
  target: [number, number, number]
  up: [number, number, number]
  fovDeg: number
}
```

### QualityPresetConfig
```typescript
interface QualityPresetConfig {
  stepSizeMultiplier: number
  maxSteps: number
  earlyExit: boolean
}
```

## Integration Example

See `components/examples/volume-comparison-example.tsx` for a complete integration example.

## Accessibility Features

All components include:
- Proper ARIA labels and roles
- Keyboard navigation support
- Screen reader friendly descriptions
- Focus management in modals
- Disabled state handling with tooltips

## Design Decisions

1. **Tooltip Provider**: QualityPresetSelector and SSIMCard include their own TooltipProvider for self-contained usage. Wrap in a parent TooltipProvider if using multiple components.

2. **Loading States**: SceneSelector shows inline loading indicator. Consider adding loading states to parent component for full-page renders.

3. **Error Handling**: Components log errors to console. Implement toast notifications in parent for user-facing errors.

4. **SSIM Calculation**: Components handle display only. SSIM calculation should be done in Web Worker (see MVP2_PRD.md for worker implementation).

5. **Image Format**: ReferenceComparisonModal accepts any image URL/data URL. Convert canvas to data URL for current render.

6. **CDN Paths**: Scene assets use `/cdn/` prefix. Update SceneSelector SCENES array if using different CDN structure.

## Performance Considerations

- Scene config JSON files are cached with `cache: 'force-cache'`
- Modal renders images only when open
- Progress bars use CSS transforms (GPU accelerated)
- Heatmap overlay uses CSS opacity (no JS calculation)

## Browser Compatibility

- Modern browsers with ES2020+ support
- WebGL2 or WebGPU required for volume rendering
- Tested on Chrome 85+, Firefox 79+, Safari 14+

## License

Components follow the project's existing license and code style.
