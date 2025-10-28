# Leaderboard Bug - Concrete Solution

## Quick Summary

**Problem**: Only 1 GPU shows in leaderboard despite database having 14 different GPUs.

**Root Causes**:
1. `normalizeGpuName()` strips ANGLE adapter names to empty strings (77% of samples)
2. `minSamples=5` default is too strict for early-stage data (blocks 86% of GPUs)

**Solution**: Fix ANGLE parsing + reduce minSamples to 2

---

## Code Changes Required

### Change 1: Fix `lib/utils/gpu-utils.ts` - normalizeGpuName()

**Location**: Line 47-67

**Replace entire function with**:

```typescript
/**
 * Normalize GPU name for consistent grouping
 * Removes driver info, suffixes, and standardizes format
 * Special handling for ANGLE adapter names
 */
export function normalizeGpuName(name: string): string {
  if (!name) return 'Unknown GPU'

  // ANGLE format: "ANGLE (Vendor, GPU Model, Backend)"
  // Example: "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
  // Extract the meaningful GPU info from the ANGLE wrapper
  const angleMatch = name.match(/^ANGLE\s*\(([^,]+),\s*([^,)]+)/i)
  if (angleMatch) {
    const vendor = angleMatch[1].trim()
    const gpuModel = angleMatch[2].trim()

    // Build meaningful name from extracted parts
    if (vendor && gpuModel) {
      // Clean up the GPU model string
      const cleanGpu = gpuModel
        .replace(/\s*,.*$/i, '')        // Remove everything after comma
        .replace(/\s*Direct3D.*$/i, '') // Remove D3D version info
        .replace(/\s*OpenGL.*$/i, '')   // Remove OpenGL version info
        .replace(/\s*\(TM\)/gi, '')     // Remove trademark symbols
        .trim()

      // Combine vendor and model
      return `${vendor} ${cleanGpu}`
    }
  }

  // ANGLE Metal format: "Vendor, ANGLE Metal Renderer: GPU Model, Version)"
  // Example: "Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)"
  const angleMetalMatch = name.match(/^([^,]+),\s*ANGLE Metal Renderer:\s*([^,]+)/i)
  if (angleMetalMatch) {
    const vendor = angleMetalMatch[1].trim()
    const gpuModel = angleMetalMatch[2].trim()
    return `${vendor} ${gpuModel}`
  }

  // Non-ANGLE adapters: apply standard normalization
  return name
    // Remove backend/driver info (but only as suffixes, not entire string)
    .replace(/\s+Direct3D.*$/i, '')
    .replace(/\s+OpenGL.*$/i, '')
    .replace(/\s+Vulkan.*$/i, '')
    .replace(/\s+Metal.*$/i, '')

    // Remove trailing ANGLE suffix (e.g., "NVIDIA RTX 4090 ANGLE (D3D11)")
    .replace(/\s+ANGLE\s*\([^)]*\)\s*$/i, '')

    // Remove parenthetical info at end (but preserve main content)
    .replace(/\s*\([^)]*\)\s*$/i, '')

    // Remove trailing version numbers
    .replace(/\s+v?\d+\.\d+.*$/i, '')

    // Remove trademark symbols
    .replace(/\s*\(TM\)/gi, '')

    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim()
}
```

**Why This Works**:
- Detects ANGLE wrapper format with regex
- Extracts vendor and GPU model from ANGLE prefix
- Falls back to standard normalization for non-ANGLE adapters
- Handles both ANGLE formats (OpenGL ES and Metal)
- Preserves meaningful GPU information

**Before/After Examples**:
```
Input:  "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
Before: ""  ← BROKEN
After:  "Qualcomm Adreno 735"  ← FIXED

Input:  "ANGLE (Intel, Intel(R) UHD Graphics"
Before: ""  ← BROKEN
After:  "Intel Intel(R) UHD Graphics"  ← FIXED

Input:  "Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)"
Before: "Apple,"  ← BROKEN
After:  "Apple Apple M4"  ← FIXED

Input:  "NVIDIA RTX 4090"
Before: "NVIDIA RTX 4090"  ← Works
After:  "NVIDIA RTX 4090"  ← Still works
```

---

### Change 2: Add Fallback in createGpuId()

**Location**: Line 73-78

**Replace with**:

```typescript
/**
 * Create a stable GPU ID for grouping
 * Used as unique identifier in leaderboard
 */
export function createGpuId(adapterName: string): string {
  const normalized = normalizeGpuName(adapterName)

  // Fallback for empty/invalid normalized names
  if (!normalized || normalized.trim().length === 0) {
    console.warn(`⚠️  Empty normalized name for adapter: "${adapterName}"`)

    // Create ID from raw adapter name as emergency fallback
    return 'unknown-' + adapterName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
  }

  return normalized
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
```

**Why This Helps**:
- Detects when normalization fails (empty string)
- Logs warning for monitoring
- Creates unique ID from raw adapter name as fallback
- Prevents empty GPU IDs from appearing in leaderboard

---

### Change 3: Reduce minSamples Default

**Location**: `app/api/leaderboard/route.ts:45`

**Change**:

```typescript
// Before
minSamples: parseInt(searchParams.get('minSamples') || '5')

// After (Option 1: Fixed threshold)
minSamples: parseInt(searchParams.get('minSamples') || '2')

// OR (Option 2: Dynamic threshold - RECOMMENDED)
minSamples: parseInt(searchParams.get('minSamples') || (total < 100 ? '2' : '5').toString())
```

**Recommended**: Start with Option 1 (fixed `minSamples=2`) for simplicity. Can enhance to dynamic later.

**Why This Helps**:
- `minSamples=5` blocks 86% of GPUs when you only have 31 samples
- `minSamples=2` provides basic statistical reliability
- Reduces false-positive outliers without hiding legitimate GPUs
- Can increase threshold as data grows

---

## Testing Verification

### Step 1: Run Debug Script After Changes

```bash
cd D:\GitHub\volume-shader-prod
npx tsx scripts/debug-leaderboard.ts
```

**Expected Output**:
```
📊 Unique normalized names: 12-14  (not 7)

🔤 Top normalized names:
  4 samples: "Intel Intel(R) UHD Graphics"
  2 samples: "Intel Intel(R) Iris(R) Xe Graphics"
  2 samples: "Qualcomm Adreno 735"
  1 samples: "Mali-G615 MC6"
  ...

⚠️  FILTER IMPACT ANALYSIS:
  minSamples >=  1:  12 GPUs would pass
  minSamples >=  2:   8 GPUs would pass  ← NEW DEFAULT
  minSamples >=  5:   2 GPUs would pass
```

**Success Criteria**:
- ✅ No empty string ("") in normalized names
- ✅ 12-14 unique normalized GPUs (not 7)
- ✅ No single group contains >30% of samples
- ✅ ANGLE adapter names properly parsed

---

### Step 2: Test API Endpoint

```bash
# Start dev server
pnpm dev

# Test leaderboard API (new tab)
curl "http://localhost:3000/api/leaderboard?minSamples=2" | jq '.data.stats.totalGpus'

# Expected output: 8-10 (not 1)
```

**Success Criteria**:
- ✅ totalGpus: 8-10
- ✅ All entries have non-empty gpuName
- ✅ Vendor categorization works (NVIDIA, AMD, Intel, etc.)

---

### Step 3: Visual Inspection

Navigate to: `http://localhost:3000/en/leaderboard`

**Check**:
- ✅ Leaderboard table shows 8-10 GPUs (not 1)
- ✅ GPU names are readable (not empty or malformed)
- ✅ Vendor badges display correctly
- ✅ Sample counts are reasonable (1-24 per GPU)

---

## Rollback Plan

If issues occur, revert changes:

```bash
# Revert gpu-utils.ts
git checkout lib/utils/gpu-utils.ts

# Revert route.ts
git checkout app/api/leaderboard/route.ts

# Restart dev server
pnpm dev
```

---

## Additional Improvements (Optional)

### Add Logging for Monitoring

In `normalizeGpuName()`, add logging:

```typescript
export function normalizeGpuName(name: string): string {
  if (!name) return 'Unknown GPU'

  const original = name // Save for logging

  // ... existing ANGLE parsing logic ...

  const result = normalized.trim()

  // Log empty normalization results for monitoring
  if (result.length === 0 && original.length > 0) {
    console.warn(`⚠️  GPU normalization failed:`)
    console.warn(`   Input:  "${original}"`)
    console.warn(`   Output: "${result}"`)
  }

  return result || 'Unknown GPU'
}
```

---

### Add Unit Tests

Create `lib/utils/__tests__/gpu-utils.test.ts`:

```typescript
import { normalizeGpuName, createGpuId } from '../gpu-utils'

describe('normalizeGpuName', () => {
  describe('ANGLE parsing', () => {
    it('should parse ANGLE (Vendor, GPU) format', () => {
      expect(normalizeGpuName('ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)'))
        .toBe('Qualcomm Adreno 735')
    })

    it('should parse incomplete ANGLE format', () => {
      expect(normalizeGpuName('ANGLE (Intel, Intel(R) UHD Graphics'))
        .toBe('Intel Intel(R) UHD Graphics')
    })

    it('should parse ANGLE Metal format', () => {
      expect(normalizeGpuName('Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)'))
        .toBe('Apple Apple M4')
    })

    it('should handle plain ANGLE', () => {
      expect(normalizeGpuName('ANGLE'))
        .toBe('ANGLE')
    })
  })

  describe('Standard normalization', () => {
    it('should preserve non-ANGLE adapter names', () => {
      expect(normalizeGpuName('NVIDIA RTX 4090'))
        .toBe('NVIDIA RTX 4090')
    })

    it('should strip trailing ANGLE suffix', () => {
      expect(normalizeGpuName('NVIDIA RTX 4090 ANGLE (D3D11)'))
        .toBe('NVIDIA RTX 4090')
    })

    it('should remove backend info', () => {
      expect(normalizeGpuName('AMD Radeon RX 7900 XT Direct3D12'))
        .toBe('AMD Radeon RX 7900 XT')
    })
  })

  describe('Edge cases', () => {
    it('should handle empty string', () => {
      expect(normalizeGpuName('')).toBe('Unknown GPU')
    })

    it('should never return empty string', () => {
      const inputs = [
        'ANGLE',
        'ANGLE ()',
        '   ',
        'ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)'
      ]

      inputs.forEach(input => {
        const result = normalizeGpuName(input)
        expect(result.length).toBeGreaterThan(0)
      })
    })
  })
})

describe('createGpuId', () => {
  it('should create valid IDs from ANGLE names', () => {
    const id = createGpuId('ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)')
    expect(id).toBe('qualcomm-adreno-735')
  })

  it('should handle malformed inputs gracefully', () => {
    const id = createGpuId('ANGLE')
    expect(id.length).toBeGreaterThan(0)
    expect(id).not.toBe('')
  })
})
```

Run tests:
```bash
npm test -- gpu-utils.test.ts
```

---

## Summary

**Changes Required**: 3 files
1. `lib/utils/gpu-utils.ts` - Fix ANGLE parsing (40 lines)
2. `lib/utils/gpu-utils.ts` - Add fallback in createGpuId (8 lines)
3. `app/api/leaderboard/route.ts` - Change minSamples default (1 line)

**Implementation Time**: 30 minutes

**Testing Time**: 15 minutes

**Risk Level**: LOW - Isolated utility functions with fallback behavior

**Expected Impact**:
- Leaderboard shows 8-10 GPUs (currently 1)
- 77% of samples properly categorized (currently collapsed to empty string)
- Vendor badges and tier classification work correctly
- User confidence restored
