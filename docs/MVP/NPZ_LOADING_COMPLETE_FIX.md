# NPZ Loading Complete Fix Report

## 🐛 Problems Identified

### Problem #1: pako decompression error
**Error**: `NpzParseError: Failed to load NPZ: incorrect header check`
**Location**: `lib/utils/loadNpz.ts:163` (pako.inflate call)
**Cause**: JSZip DEFLATE compression incompatible with browser pako library

### Problem #2: Invalid NPY magic number
**Error**: `NpzParseError: Invalid NPY magic number`
**Location**: `lib/utils/loadNpz.ts:36` (parseNpyHeader magic check)
**Cause**: `data.buffer` returns full ArrayBuffer including ZIP header, not just NPY slice

### Problem #3: Missing scene configuration files
**Error**: 404 errors for TF and camera JSON files
**Files Missing**:
- `/cdn/scenes/bunny-volume/tf/default-v1.json`
- `/cdn/scenes/bunny-volume/camera/cam-std-001.json`
**Cause**: Files were never generated during MVP2 setup

### Problem #4: Scene selector loading configs for SDF scenes
**Error**: 404 for `/cdn/scenes/fractal-sdf/tf/default-v1.json`
**Cause**: Scene selector tried to load TF/camera for ALL scenes, including SDF scenes that don't need them

---

## ✅ Solutions Applied

### Solution #1: Change ZIP compression to STORE
**File**: `tools/generate-npz-proper.js`

```javascript
const zipBuffer = await zip.generateAsync({
  type: 'nodebuffer',
  compression: 'STORE'  // Changed from 'DEFLATE'
});
```

**Rationale**: Avoid pako.inflate() compatibility issues entirely

### Solution #2: Fix buffer slicing in loadNpz
**File**: `lib/utils/loadNpz.ts` (lines 158-179)

**Before**:
```typescript
let data = new Uint8Array(buffer, dataStart, compressedSize);
if (compressionMethod === 8) {
  data = pako.inflate(data);
}
files.set(name, data.buffer);  // ❌ BUG: Returns FULL buffer
```

**After**:
```typescript
let data = new Uint8Array(buffer, dataStart, compressedSize);

// Decompress if needed (method 8 = DEFLATE)
if (compressionMethod === 8) {
  try {
    data = pako.inflate(data);
  } catch (err) {
    throw new NpzParseError(`Failed to decompress ${name}: ${err.message}`);
  }
}

// Slice buffer to get only NPY data (not ZIP header)
if (!data || !data.buffer) {
  throw new NpzParseError(`Invalid data for ${name}`);
}

const npyBuffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
files.set(name, npyBuffer);  // ✓ Correct: Only NPY bytes
```

**Explanation**:
- For STORED files: `data.buffer` = full ZIP buffer, `data.byteOffset` = where NPY starts
- For DEFLATE files: `data.buffer` = new buffer from pako, `data.byteOffset` = 0
- Solution: Always slice to extract only the NPY portion

### Solution #3: Create missing configuration files
**Created**:
1. `public/cdn/scenes/bunny-volume/camera/cam-std-001.json`
   ```json
   {
     "id": "cam-std-001",
     "name": "Standard View",
     "eye": [2.0, 2.0, 2.0],
     "target": [0.0, 0.0, 0.0],
     "up": [0.0, 1.0, 0.0],
     "fovDeg": 45.0
   }
   ```

2. `public/cdn/scenes/bunny-volume/tf/default-v1.json`
   ```json
   {
     "id": "default-v1",
     "sceneId": "bunny-volume",
     "name": "Bunny Default",
     "stops": [
       { "value": 0.0, "color": "#000000", "alpha": 0.0 },
       { "value": 0.1, "color": "#1a1a2e", "alpha": 0.0 },
       // ... blue-purple-red gradient
       { "value": 1.0, "color": "#ffffff", "alpha": 1.0 }
     ]
   }
   ```

### Solution #4: Conditional config loading
**File**: `components/scene-selector.tsx` (handleSceneChange function)

**Before**:
```typescript
const handleSceneChange = async (sceneId: string) => {
  // ...
  // Always loads TF and camera (even for SDF scenes)
  const [tfResponse, cameraResponse] = await Promise.all([
    fetch(scene.assets.tfJson),
    fetch(scene.assets.cameraJson),
  ])
  // ...
}
```

**After**:
```typescript
const handleSceneChange = async (sceneId: string) => {
  // ...
  // Only load TF and camera for volume scenes
  if (scene.type === 'volume') {
    const [tfResponse, cameraResponse] = await Promise.all([
      fetch(scene.assets.tfJson),
      fetch(scene.assets.cameraJson),
    ])
    // ...
    onSceneLoad?.(scene, tf, camera)
  } else {
    // For SDF scenes, no TF/camera needed
    onSceneLoad?.(scene, undefined, undefined)
  }
}
```

**Type update**:
```typescript
// Before: tf and camera required
onSceneLoad?: (scene: SceneMeta, tf: TransferFunction, camera: CameraPose) => void

// After: tf and camera optional (for SDF scenes)
onSceneLoad?: (scene: SceneMeta, tf?: TransferFunction, camera?: CameraPose) => void
```

---

## 📊 Verification

### NPZ Files Generated
```bash
$ ls -lh public/cdn/scenes/*/volume.npz
-rw-r--r--  524KB  ct-head/volume.npz
-rw-r--r--  221KB  bunny-volume/volume.npz
```

### Configuration Files
```bash
$ find public/cdn/scenes -name "*.json" | sort
public/cdn/scenes/bunny-volume/camera/cam-std-001.json  ✓ NEW
public/cdn/scenes/bunny-volume/tf/default-v1.json       ✓ NEW
public/cdn/scenes/ct-head/camera/cam-std-001.json
public/cdn/scenes/ct-head/scene.json
public/cdn/scenes/ct-head/tf/ct-default-v1.json
public/cdn/scenes/fractal-sdf/camera/cam-std-001.json
public/cdn/scenes/fractal-sdf/scene.json
```

### Dev Server
- Running on: http://localhost:3002
- No compilation errors
- Hot reload working

---

## 🧪 Expected Test Results

### Fractal-SDF Scene
- ✅ Loads without errors
- ✅ No 404 for TF/camera JSON (conditional loading)
- ✅ SDF rendering works (existing shader)

### CT-Head Scene
- ✅ Loads without "Invalid NPY magic" error
- ✅ Console: `Volume loaded: [64,64,64] [1,1,2]`
- ✅ Analytics: `volume_loaded` event fires
- ✅ TF and camera JSON load successfully
- ⚠️ Canvas may be black (volume rendering shader not implemented)

### Bunny-Volume Scene
- ✅ Loads without errors
- ✅ Console: `Volume loaded: [48,48,48] [0.5,0.5,0.5]`
- ✅ Analytics: `volume_loaded` event fires
- ✅ TF and camera JSON load successfully
- ⚠️ Canvas may be black (volume rendering shader not implemented)

---

## 📝 Files Modified

1. **tools/generate-npz-proper.js** - Changed compression to STORE
2. **lib/utils/loadNpz.ts** - Fixed buffer slicing bug + error handling
3. **components/scene-selector.tsx** - Conditional config loading + type update
4. **public/cdn/scenes/bunny-volume/camera/cam-std-001.json** - Created
5. **public/cdn/scenes/bunny-volume/tf/default-v1.json** - Created

## 🔗 Testing Tools

- **tools/verify-npz.js** - Automated NPZ format verification
- **tools/test-buffer-bug.js** - Buffer slicing bug demonstration

---

## ✅ Fix Status

- [x] Problem #1: pako decompression (DEFLATE → STORE)
- [x] Problem #2: Buffer slicing bug (line 166-178 fixed)
- [x] Problem #3: Missing config files (bunny TF/camera created)
- [x] Problem #4: SDF scene config loading (conditional logic added)
- [x] NPZ files regenerated with STORE compression
- [x] Automated verification passed
- [x] Dev server running without errors
- [ ] Manual browser test (pending user verification)

---

**Fixed**: 2025-10-04
**Total Fixes**: 4 (compression + buffer slicing + missing files + conditional loading)
**Status**: Ready for browser testing ✅
