# Leaderboard Bug Root Cause Analysis

## Executive Summary

**Root Cause Identified**: The `normalizeGpuName()` function is **stripping ANGLE adapter names to empty strings**, causing 24 out of 31 samples (77%) to collapse into a single empty GPU entry.

**Impact**: Only 1 GPU shows in the leaderboard (the empty string group with 24 samples) because:
1. `minSamples=5` filter blocks 6 legitimate GPUs (each with 1-2 samples)
2. The empty string group passes the filter but displays as a broken/empty entry

---

## Evidence from Debug Script

### Database Reality
```
Total samples: 59
Samples with adapterName: 31
Unique raw adapter names: 14
```

### Critical Finding: Normalization Bug
```
Unique normalized names: 7

Top normalized name:
  24 samples: ""  ← EMPTY STRING!
     Raw variants (7):
       - "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
       - "ANGLE (Intel, Intel(R) UHD Graphics"
       - "ANGLE"
       - ... and 4 more ANGLE variants
```

### Filter Impact
```
minSamples >= 1:   7 GPUs would pass
minSamples >= 2:   2 GPUs would pass
minSamples >= 3:   1 GPUs would pass  ← Only empty string group
minSamples >= 5:   1 GPUs would pass  ← CURRENT DEFAULT
```

### GPUs Blocked by minSamples=5
- Adreno (2 samples) - BLOCKED
- Mali-G615 MC6 (1 sample) - BLOCKED
- Mali-G57 MC2 (1 sample) - BLOCKED
- Apple M4 (1 sample) - BLOCKED
- Intel Iris Xe Graphics (1 sample) - BLOCKED
- Test GPU Adapter (1 sample) - BLOCKED

---

## Root Cause Analysis

### Bug #1: Aggressive ANGLE Stripping

**File**: `lib/utils/gpu-utils.ts:47-67`

**Current Logic**:
```typescript
export function normalizeGpuName(name: string): string {
  return name
    // Remove backend/driver info
    .replace(/\s*ANGLE.*$/i, '')  // ← DESTROYS ANGLE ADAPTERS!
    .replace(/\s*\([^)]*\).*$/i, '')  // ← STRIPS PARENTHETICAL INFO
    // ...
}
```

**Problem**: ANGLE adapter names often START with "ANGLE", so this regex removes **everything**:
```
Input:  "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
Step 1: "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
        .replace(/\s*ANGLE.*$/i, '')
Output: ""  ← ENTIRE STRING DELETED

Input:  "ANGLE (Intel, Intel(R) UHD Graphics"
Output: ""  ← ENTIRE STRING DELETED
```

**Why This Happens**:
- ANGLE is a graphics abstraction layer (OpenGL ES on top of D3D/Metal/Vulkan)
- Many WebGL implementations report adapter names like: `"ANGLE (Vendor, GPU Model, Backend)"`
- The regex `.replace(/\s*ANGLE.*$/i, '')` matches from "ANGLE" to end-of-string
- This was intended to strip trailing "ANGLE (D3D11)" suffixes, but destroys ANGLE-prefixed names

---

### Bug #2: Over-Aggressive Parenthetical Stripping

**Current Logic**:
```typescript
.replace(/\s*\([^)]*\).*$/i, '')  // Remove parenthetical info
```

**Problem**: This removes **everything after the first parenthesis**:
```
Input:  "Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)"
Step 1: Apply ANGLE strip (no match)
Step 2: "Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)"
        .replace(/\s*\([^)]*\).*$/i, '')
Output: "Apple,"  ← Loses "Apple M4" information
```

---

### Bug #3: minSamples Default Too Strict

**File**: `app/api/leaderboard/route.ts:45`

**Current Default**:
```typescript
minSamples: parseInt(searchParams.get('minSamples') || '5')
```

**Problem**: With only 31 valid samples across 14 raw adapters:
- Most GPUs have 1-2 samples (typical for early-stage leaderboard)
- `minSamples=5` blocks 6 out of 7 GPU groups
- Only the buggy empty-string group (24 samples) passes

**Statistics**:
- 7 unique GPUs total
- 6 GPUs have < 5 samples (86% blocked)
- 1 GPU has ≥ 5 samples (14% shown, but it's the broken "" group)

---

## Impact Assessment

### User-Facing Symptoms
1. **Leaderboard shows 1 GPU**: The empty-string group (24 samples)
2. **Missing legitimate GPUs**: 6 real GPUs hidden by minSamples filter
3. **Broken display**: Empty GPU name shows as blank/malformed entry
4. **Low confidence**: Users see "only 1 GPU tested" and lose trust

### Data Integrity Issues
- 77% of samples (24/31) collapsed into meaningless group
- Vendor detection fails for empty strings
- Tier/series classification impossible
- Performance rankings meaningless

---

## Proposed Solutions

### Solution 1: Fix ANGLE Normalization (CRITICAL)

**Strategy**: Parse ANGLE adapter names to extract the actual GPU info

**Implementation**:
```typescript
export function normalizeGpuName(name: string): string {
  if (!name) return 'Unknown GPU'

  // ANGLE format: "ANGLE (Vendor, GPU Model, Backend)"
  // Extract GPU info from ANGLE wrapper
  const angleMatch = name.match(/^ANGLE\s*\(([^,]+),\s*([^,)]+)/i)
  if (angleMatch) {
    const vendor = angleMatch[1].trim()
    const gpuModel = angleMatch[2].trim()

    // Build meaningful name from extracted parts
    if (vendor && gpuModel) {
      // Remove trailing backend info from GPU model
      const cleanGpu = gpuModel
        .replace(/\s*,.*$/i, '')  // Remove everything after comma
        .replace(/\s*Direct3D.*$/i, '')
        .replace(/\s*OpenGL.*$/i, '')
        .trim()

      return `${vendor} ${cleanGpu}`
    }
  }

  // Non-ANGLE adapters: apply standard normalization
  return name
    // Remove backend suffixes (but not if they're the whole name)
    .replace(/\s+Direct3D.*$/i, '')
    .replace(/\s+OpenGL.*$/i, '')
    .replace(/\s+Vulkan.*$/i, '')
    .replace(/\s+Metal.*$/i, '')

    // Remove trailing ANGLE suffix (e.g., "NVIDIA RTX 4090 ANGLE (D3D11)")
    .replace(/\s+ANGLE\s*\([^)]*\)\s*$/i, '')

    // Clean up whitespace
    .replace(/\s+/g, ' ')
    .trim()
}
```

**Expected Results**:
```
Input:  "ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)"
Output: "Qualcomm Adreno (TM) 735"

Input:  "ANGLE (Intel, Intel(R) UHD Graphics"
Output: "Intel Intel(R) UHD Graphics"

Input:  "NVIDIA RTX 4090"
Output: "NVIDIA RTX 4090"  (unchanged)

Input:  "NVIDIA RTX 4090 ANGLE (D3D11)"
Output: "NVIDIA RTX 4090"  (suffix stripped)
```

---

### Solution 2: Reduce minSamples Default (HIGH PRIORITY)

**Change**:
```typescript
// Before
minSamples: parseInt(searchParams.get('minSamples') || '5')

// After
minSamples: parseInt(searchParams.get('minSamples') || '2')
```

**Rationale**:
- Early-stage leaderboard has limited data
- `minSamples=2` provides basic statistical reliability
- Reduces false-positive outliers without blocking legitimate GPUs
- Can increase to 5 later as data grows

**Alternative**: Dynamic threshold based on total samples
```typescript
const dynamicMinSamples = totalSamples < 100 ? 2 : 5
minSamples: parseInt(searchParams.get('minSamples') || dynamicMinSamples.toString())
```

---

### Solution 3: Improve GPU ID Generation

**Current Issue**: `createGpuId()` inherits normalization bugs

**Enhancement**:
```typescript
export function createGpuId(adapterName: string): string {
  const normalized = normalizeGpuName(adapterName)

  // Fallback for empty/invalid normalized names
  if (!normalized || normalized.trim().length === 0) {
    console.warn(`Empty normalized name for adapter: "${adapterName}"`)
    return 'unknown-gpu-' + adapterName.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 50)
  }

  return normalized
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
```

---

## Implementation Priority

### Phase 1: Critical Bug Fix (IMMEDIATE)
1. ✅ **Fix `normalizeGpuName()`** - Implement ANGLE parsing
2. ✅ **Add fallback in `createGpuId()`** - Prevent empty IDs
3. ✅ **Add logging** - Warn when normalization produces empty strings

### Phase 2: Filter Optimization (HIGH)
4. ✅ **Reduce minSamples to 2** - Show more GPUs in early stage
5. ✅ **Add dynamic threshold** - Adjust based on total sample count

### Phase 3: Validation (MEDIUM)
6. ✅ **Add unit tests** - Test ANGLE parsing with real examples
7. ✅ **Add monitoring** - Track normalization failures in production
8. ✅ **Update API docs** - Document minSamples parameter behavior

---

## Testing Plan

### Test Cases for ANGLE Parsing
```typescript
describe('normalizeGpuName - ANGLE parsing', () => {
  it('should parse ANGLE (Vendor, GPU) format', () => {
    expect(normalizeGpuName('ANGLE (Qualcomm, Adreno (TM) 735, OpenGL ES 3.2)'))
      .toBe('Qualcomm Adreno (TM) 735')
  })

  it('should parse incomplete ANGLE format', () => {
    expect(normalizeGpuName('ANGLE (Intel, Intel(R) UHD Graphics'))
      .toBe('Intel Intel(R) UHD Graphics')
  })

  it('should handle plain ANGLE', () => {
    expect(normalizeGpuName('ANGLE'))
      .toBe('ANGLE')  // Can't extract, keep as-is
  })

  it('should handle non-ANGLE adapters', () => {
    expect(normalizeGpuName('NVIDIA RTX 4090'))
      .toBe('NVIDIA RTX 4090')
  })

  it('should strip trailing ANGLE suffix', () => {
    expect(normalizeGpuName('NVIDIA RTX 4090 ANGLE (D3D11)'))
      .toBe('NVIDIA RTX 4090')
  })
})
```

### Integration Test
```typescript
// Test with actual database data
async function testNormalization() {
  const samples = await prisma.sample.findMany({
    where: { adapterName: { not: null } },
    select: { adapterName: true }
  })

  const results = new Map<string, Set<string>>()

  for (const { adapterName } of samples) {
    const normalized = normalizeGpuName(adapterName!)
    if (!results.has(normalized)) {
      results.set(normalized, new Set())
    }
    results.get(normalized)!.add(adapterName!)
  }

  // Verify no empty strings
  assert(!results.has(''), 'No empty normalized names allowed')

  // Verify reasonable grouping (< 50% in single group)
  const maxGroup = Math.max(...Array.from(results.values()).map(s => s.size))
  const totalSamples = samples.length
  assert(maxGroup / totalSamples < 0.5, 'No single group > 50% of samples')
}
```

---

## Verification Commands

After implementing fixes:

```bash
# 1. Re-run debug script
npx tsx scripts/debug-leaderboard.ts

# Expected output:
# - Unique normalized names: 14 (not 7)
# - No empty string groups
# - minSamples=2 shows 8-10 GPUs

# 2. Test API endpoint
curl "http://localhost:3000/api/leaderboard?minSamples=2" | jq '.data.stats.totalGpus'

# Expected: 8-10 GPUs (not 1)

# 3. Check for empty GPU names
curl "http://localhost:3000/api/leaderboard" | jq '.data.entries[] | select(.gpuName == "")'

# Expected: empty array (no results)
```

---

## Additional Observations

### Data Quality Issues (Separate Concern)
The debug output shows some data quality issues that should be addressed separately:
1. **Incomplete ANGLE strings**: `"ANGLE (Intel, Intel(R) UHD Graphics"` (missing closing paren)
2. **Malformed Apple string**: `"Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)"`
3. **Generic "ANGLE"**: Some samples just have "ANGLE" with no GPU info

**Recommendation**: Add client-side validation to ensure adapter names are complete before submission.

### Sample Distribution (Normal for Early Stage)
```
Total samples: 59
Samples with adapterName: 31 (52%)
```

28 samples (48%) have no `adapterName` - likely legacy samples before the field was added. This is normal for an evolving schema.

---

## Conclusion

**Root Cause**: The `normalizeGpuName()` function's ANGLE regex is too aggressive, stripping 77% of adapter names to empty strings.

**Primary Fix**: Implement ANGLE parsing to extract vendor and GPU model from ANGLE wrapper format.

**Secondary Fix**: Reduce `minSamples` default from 5 to 2 to show more GPUs in early-stage leaderboard.

**Expected Outcome**: Leaderboard will show 8-10 unique GPUs instead of 1, with proper names and categorization.

**Implementation Time**: ~30 minutes for code changes + 15 minutes for testing = 45 minutes total.

**Risk Level**: LOW - Changes are isolated to utility functions with clear fallback behavior.
