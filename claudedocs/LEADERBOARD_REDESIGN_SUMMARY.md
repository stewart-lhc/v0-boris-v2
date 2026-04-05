# Leaderboard Redesign Summary

## Overview

Successfully redesigned the leaderboard system from GPU-aggregated rankings to individual sample-based rankings with preset and device type filtering.

## Key Changes

### 1. Ranking System Transform
- **From**: GPU-aggregated leaderboard (grouped by GPU model)
- **To**: Individual sample leaderboard (each benchmark submission)
- **Why**: Attract users to compete for rankings with their specific setups

### 2. New Leaderboard Structure

**10 Independent Leaderboards** (5 presets × 2 device types):

| Preset | Device Types | Routes |
|--------|--------------|--------|
| Ultra Low | Phone, PC | `/leaderboard/ultralow/phone`, `/leaderboard/ultralow/pc` |
| Low | Phone, PC | `/leaderboard/low/phone`, `/leaderboard/low/pc` |
| Balanced | Phone, PC | `/leaderboard/balanced/phone`, `/leaderboard/balanced/pc` |
| High | Phone, PC | `/leaderboard/high/phone`, `/leaderboard/high/pc` |
| Very High | Phone, PC | `/leaderboard/veryhigh/phone`, `/leaderboard/veryhigh/pc` |

### 3. Display Changes

**Added**:
- User ID column (last 10 characters of sessionId)
- Ranking column with medals (🥇🥈🥉)

**Removed**:
- Tests column (sample count)
- GPU aggregation statistics

**Kept**:
- FPS metrics
- GPU information
- Stability scores
- API (WebGL2/WebGPU) tags

### 4. Pagination
- Changed from 50 items per page to **10 items per page**
- Faster page loading
- Better mobile experience

## Implementation Details

### New Files Created

1. **Device Detection Utility** (`lib/utils/device-detection.ts`)
   - Detects device type (phone vs PC) from User Agent, screen size, and GPU name
   - Validates and normalizes preset names
   - Provides routing validation

2. **API Route** (`app/api/leaderboard/samples/route.ts`)
   - Fetches individual samples filtered by preset and device type
   - Implements caching (2-minute TTL)
   - Supports pagination, sorting, and filtering

3. **Dynamic Route Page** (`app/[locale]/leaderboard/[preset]/[deviceType]/page.tsx`)
   - Client-side page with preset and device type navigation tabs
   - Displays rankings with user IDs
   - Handles pagination

4. **Root Leaderboard Page** (`app/[locale]/leaderboard/page.tsx`)
   - Redirects to default: `/leaderboard/balanced/pc`

### Updated Files

1. **Type Definitions** (`lib/types/leaderboard.ts`)
   - Added `SampleLeaderboardEntry` interface
   - Added `SampleLeaderboardQuery` and `SampleLeaderboardResponse` types
   - Added `DeviceType` and `PresetName` types

2. **Old GPU Leaderboard** (moved to `/leaderboard-gpus`)
   - Preserved for reference/comparison
   - Can be restored if needed

## Device Type Detection

The system uses a multi-factor detection algorithm:

```typescript
// Factors (weighted):
1. User Agent detection (weight: 3)
   - Mobile patterns: Android, iPhone, iPad, etc.

2. Screen dimensions (weight: 2)
   - Small screens (< 1000px max dimension)
   - Portrait aspect ratio (> 1.5)

3. GPU detection (weight: 3)
   - Mobile GPUs: Adreno, Mali, PowerVR
   - Desktop GPUs: GeForce, Radeon, Intel Arc, etc.
```

## Preset Normalization

| Database Value | URL Format | Display Name |
|----------------|------------|--------------|
| Ultra Low | ultralow | Ultra Low |
| Low | low | Low |
| Balanced | balanced | Balanced |
| High | high | High |
| Very High | veryhigh | Very High |

## API Endpoints

### New Sample Leaderboard API
```
GET /api/leaderboard/samples?preset={preset}&deviceType={deviceType}&page={page}
```

**Required Parameters**:
- `preset`: ultralow | low | balanced | high | veryhigh
- `deviceType`: phone | pc

**Optional Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 50)
- `vendor`: Filter by GPU vendor
- `api`: Filter by webgl2 or webgpu
- `search`: Search in GPU name
- `sortBy`: fps | stability | createdAt (default: fps)
- `sortOrder`: asc | desc (default: desc)

**Response Example**:
```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "id": "cm3dh4wz60014dkf8qjzxvzd1",
        "userId": "cm3dh4wz60013dkf8qjzxvzd0",
        "userIdShort": "013dkf8qjz",
        "rank": 1,
        "fps": 245.3,
        "fpsMin": 230.1,
        "fpsMax": 260.5,
        "frameTime": 4.08,
        "stability": 92.5,
        "gpuName": "NVIDIA RTX 4090",
        "vendor": "NVIDIA",
        "api": "webgpu",
        "backend": "D3D12",
        "os": "Windows 11",
        "browserName": "Chrome 128",
        "preset": "Balanced",
        "deviceType": "pc",
        "createdAt": "2024-10-25T10:00:00.000Z"
      }
    ],
    "pagination": {
      "total": 150,
      "page": 1,
      "limit": 10,
      "pages": 15,
      "hasNext": true,
      "hasPrev": false
    },
    "stats": {
      "totalSubmissions": 150,
      "topFps": 245.3,
      "avgFps": 120.5,
      "topGpu": "NVIDIA RTX 4090",
      "lastUpdate": "2024-10-25T10:00:00.000Z"
    },
    "filters": {
      "preset": "Balanced",
      "deviceType": "pc",
      "vendors": ["NVIDIA", "AMD", "Intel"],
      "apis": ["webgl2", "webgpu"]
    }
  },
  "timestamp": "2024-10-25T10:00:00.000Z"
}
```

### Old GPU Leaderboard API
```
GET /api/leaderboard
```
- Still available
- Returns GPU-aggregated rankings
- Used by `/leaderboard-gpus` page

## Navigation Structure

```
/leaderboard
  â"œâ"€â"€ Redirects to → /leaderboard/balanced/pc
  â""â"€â"€ [preset]
      â""â"€â"€ [deviceType]
          â""â"€â"€ page.tsx (Sample leaderboard with navigation tabs)

/leaderboard-gpus
  â""â"€â"€ page.tsx (Old GPU-aggregated leaderboard)
```

## UI Features

### Page Header
- Trophy icon with "Rankings" title
- Quality preset and device type display

### Navigation Tabs
- **Preset Tabs**: Switch between Ultra Low, Low, Balanced, High, Very High
- **Device Tabs**: Toggle between 📱 Mobile and 💻 Desktop

### Stats Cards
- Total Submissions
- Top FPS (highlighted in primary color)
- Average FPS
- Top GPU (with truncation for long names)

### Rankings Table
Columns:
1. **Rank** - With medals for top 3
2. **User ID** - Last 10 characters, styled in primary color
3. **GPU** - Name and vendor
4. **FPS** - Bold, primary color
5. **Stability** - Percentage
6. **API** - Badge (WebGL2/WebGPU)

### Pagination
- Shows "X-Y of Z submissions"
- Previous/Next buttons
- Page number buttons (up to 5 visible)
- Smart page number display based on current page

## Testing Checklist

- [ ] Test all 10 leaderboard routes load correctly
- [ ] Verify device type detection works for mobile and desktop samples
- [ ] Confirm pagination works (10 items per page)
- [ ] Check user ID display (last 10 characters)
- [ ] Verify sorting by FPS (descending by default)
- [ ] Test navigation between presets and device types
- [ ] Confirm stats cards show correct data
- [ ] Verify medals display for top 3 ranks
- [ ] Test API caching (2-minute TTL)
- [ ] Check error handling (no data, database errors)

## Migration Notes

### For Users
- `/leaderboard` now shows individual sample rankings instead of GPU rankings
- Old GPU rankings available at `/leaderboard-gpus`
- Users can now see their specific benchmark submissions in rankings
- Separate leaderboards for different quality presets and device types encourage fair competition

### For Developers
- Device detection algorithm may need tuning based on real-world data
- Cache TTL (2 minutes) can be adjusted based on submission frequency
- Preset names must match database exactly (case-sensitive: "Ultra Low", not "ultra low")
- Session IDs used as user identifiers (consider adding dedicated userId field in future)

## Performance Considerations

- **API Caching**: 2-minute cache reduces database load
- **Pagination**: 10 items per page keeps payloads small
- **Device Detection**: Client-side for dynamic routing, server-side for data filtering
- **Index Recommendations**:
  - Add composite index on `(presetName, sessionId, fps)`
  - Consider index on `(userAgent, screenWidth, screenHeight)` for device detection

## Future Enhancements

1. **User Profiles**: Dedicated userId instead of sessionId
2. **Submission History**: View all submissions for a user
3. **Filtering**: Add more filters (backend, OS, browser)
4. **Search**: Search by user ID or GPU name
5. **Export**: Download leaderboard data as CSV/JSON
6. **Badges**: Award badges for top performers
7. **Time Ranges**: Filter by submission date (today, week, month, all-time)
8. **Device Verification**: Improve device detection accuracy with additional signals

## Related Documentation

- Original leaderboard implementation: `docs/LEADERBOARD_IMPLEMENTATION.md` (if exists)
- API documentation: See inline comments in route files
- Type definitions: `lib/types/leaderboard.ts`

---

**Implementation Date**: 2024-10-25
**Status**: Ready for testing
**Breaking Changes**: Yes - `/leaderboard` route behavior changed
