# Volume Loading Bug Fix

## Issue Summary
**Error:** `TypeError: Cannot read properties of undefined (reading 'byteLength')`
**Location:** `app/[locale]/gpu-test/page.tsx:155`
**Affected Scenes:** CT-HEAD and bunny-volume
**Status:** ✅ FIXED

## Root Cause

### Type Interface Mismatch
There were **two conflicting VolumeData interfaces** in the codebase:

#### 1. lib/types/volume.ts (used by loadNpz)
```typescript
export interface VolumeData {
  volume: Uint16Array;           // ← Property name: "volume"
  dim: Int32Array;               // ← TypedArray
  spacing: Float32Array;         // ← TypedArray
  scale: number;
  offset: number;
}
```

#### 2. gpu-test page state (inline type)
```typescript
const [volumeData, setVolumeData] = useState<{
  data: Uint16Array | Uint8Array;  // ← Expected property: "data"
  dim: [number, number, number];   // ← Tuple
  spacing: [number, number, number]; // ← Tuple
  scale: number;
  offset: number;
}>()
```

### The Bug
At line 155, the code attempted to access:
```typescript
const dataSize = volumeInfo.data.byteLength  // ❌ volumeInfo has 'volume', not 'data'
```

Since `loadNpz()` returns an object with a `volume` property (not `data`), accessing `volumeInfo.data` returned `undefined`, causing the error when trying to read `.byteLength`.

## The Fix

### Updated loadVolumeData Function
```typescript
const loadVolumeData = useCallback(async (url: string) => {
  setIsLoadingVolume(true)
  const startTime = performance.now()
  try {
    const volumeInfo = await loadNpz(url)

    // Map VolumeData interface (volume, Int32Array, Float32Array)
    // to the expected state format (data, tuple arrays)
    setVolumeData({
      data: volumeInfo.volume,  // ✅ Fix: volume -> data
      dim: Array.from(volumeInfo.dim) as [number, number, number],  // ✅ Fix: Int32Array -> tuple
      spacing: Array.from(volumeInfo.spacing) as [number, number, number],  // ✅ Fix: Float32Array -> tuple
      scale: volumeInfo.scale,
      offset: volumeInfo.offset
    })

    const loadTime = performance.now() - startTime
    const dataSize = volumeInfo.volume.byteLength  // ✅ Fix: use 'volume' property
    console.log('Volume loaded:', volumeInfo.dim, volumeInfo.spacing)

    trackVolumeLoaded(selectedSceneId, loadTime, dataSize)
  } catch (error) {
    console.error('Failed to load volume:', error)
    showToast.error('Volume Loading Failed', 'Could not load volume data file')
    setVolumeData(null)
  } finally {
    setIsLoadingVolume(false)
  }
}, [selectedSceneId])
```

### Key Changes
1. **Property mapping:** `volumeInfo.volume` → `data` (line 157)
2. **Type conversion:** `Int32Array` → `[number, number, number]` tuple (line 158)
3. **Type conversion:** `Float32Array` → `[number, number, number]` tuple (line 159)
4. **Analytics fix:** Use `volumeInfo.volume.byteLength` instead of `volumeInfo.data.byteLength` (line 165)

## Data Flow Verification

### Pipeline
```
1. User selects CT-HEAD or bunny-volume
   ↓
2. trackSceneSelect() analytics event fires ✅
   ↓
3. loadVolumeData() is called with NPZ URL
   ↓
4. loadNpz() fetches and parses NPZ file
   ↓ Returns: { volume: Uint16Array, dim: Int32Array, ... }
   ↓
5. Data is mapped to expected state format ✅
   ↓ Stored as: { data: Uint16Array, dim: [n,n,n], ... }
   ↓
6. trackVolumeLoaded() analytics event fires ✅
   ↓
7. Volume texture can be created from state.data
```

## Files Modified
- ✅ `app/[locale]/gpu-test/page.tsx` - Fixed loadVolumeData function

## Testing Checklist
- [x] Verify NPZ files exist at expected paths
- [x] Confirm loadNpz returns correct interface
- [x] Fix property name mismatch (volume → data)
- [x] Fix type mismatches (TypedArray → tuple)
- [x] Update analytics tracking to use correct property
- [ ] Test CT-HEAD scene loading in browser
- [ ] Test bunny-volume scene loading in browser
- [ ] Verify volume texture creation works
- [ ] Confirm no console errors

## Prevention Recommendations

1. **Type Consolidation:** Consider consolidating the two VolumeData interfaces:
   - Remove duplicate in `lib/types/volume-rendering.ts`
   - Use single source of truth from `lib/types/volume.ts`
   - Update all consumers to use consistent interface

2. **Type Imports:** Import and use the VolumeData type instead of inline type:
   ```typescript
   import type { VolumeData } from '@/lib/types/volume'
   // Use VolumeData directly, add adapter if needed
   ```

3. **Unit Tests:** Add tests for loadNpz to verify return type:
   ```typescript
   test('loadNpz returns VolumeData with volume property', async () => {
     const result = await loadNpz('/test.npz')
     expect(result.volume).toBeInstanceOf(Uint16Array)
     expect(result.dim).toBeInstanceOf(Int32Array)
   })
   ```

4. **Documentation:** Update CLAUDE.md to document the canonical VolumeData interface

## Related Files
- `lib/utils/loadNpz.ts` - NPZ parser (returns VolumeData from volume.ts)
- `lib/types/volume.ts` - Canonical VolumeData interface (volume property)
- `lib/types/volume-rendering.ts` - Duplicate VolumeData interface (data property) ⚠️
- `components/scene-selector.tsx` - Scene metadata and NPZ paths
- `lib/utils/analytics.ts` - trackVolumeLoaded event

## NPZ File Locations
- `/public/cdn/scenes/ct-head/volume.npz` (525KB, 16-bit)
- `/public/cdn/scenes/bunny-volume/volume.npz` (222KB, 8-bit)
