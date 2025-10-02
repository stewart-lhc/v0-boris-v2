# Browser & OS Detection Utility

Robust browser and operating system detection utility using modern User-Agent Client Hints API with fallback to traditional User-Agent parsing.

## Features

- ✅ **Modern API First**: Uses User-Agent Client Hints when available
- ✅ **Graceful Fallback**: Falls back to User-Agent string parsing
- ✅ **Version Information**: Includes version numbers for browsers and OS
- ✅ **Mobile Detection**: Detects mobile devices accurately
- ✅ **Error Handling**: Robust error handling with sensible defaults
- ✅ **TypeScript Support**: Full type definitions included
- ✅ **React Hooks**: Includes ready-to-use React hook
- ✅ **GPU Detection**: Additional utilities for WebGL/graphics detection

## Supported Browsers

- Chrome, Firefox, Safari, Edge, Opera
- Internet Explorer, Chromium
- Includes version detection

## Supported Operating Systems

- Windows (with version and architecture)
- macOS/OS X (with version)
- Linux (including Ubuntu)
- iOS (with device type)
- Android (with device model)
- Chrome OS, FreeBSD

## Installation

The utility is already integrated into your project's lib/utils directory.

## Basic Usage

```typescript
import { detectBrowserOs, detectBrowserOsSync } from '@/lib/utils/ua'

// Async version (recommended)
const browserInfo = await detectBrowserOs()
console.log(`${browserInfo.browser} on ${browserInfo.os}`)

// Synchronous version
const browserInfoSync = detectBrowserOsSync()
console.log(`${browserInfoSync.browser} on ${browserInfoSync.os}`)
```

## React Component Usage

```tsx
import { DeviceInfo } from '@/lib/utils/device-info-example'

function App() {
  return (
    <DeviceInfo
      showMobileWarning={true}
      className="p-4"
    />
  )
}
```

## React Hook Usage

```tsx
import { useBrowserDetection } from '@/lib/utils/device-info-example'

function MyComponent() {
  const { browserOS, error, loading, mobile } = useBrowserDetection()

  if (loading) return <div>Detecting browser...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div>
      <p>Browser: {browserOS?.browser}</p>
      <p>OS: {browserOS?.os}</p>
      <p>Mobile: {mobile ? 'Yes' : 'No'}</p>
    </div>
  )
}
```

## Utility Functions

```typescript
import {
  isMobile,
  getBrowserName,
  getOSName,
  checkBrowserCompatibility
} from '@/lib/utils/ua'

// Check if mobile device
const mobile = isMobile() // boolean

// Get simple names (without version)
const browser = getBrowserName() // "Chrome"
const os = getOSName() // "Windows"

// Check browser compatibility
const { isCompatible, warnings, browserInfo } = checkBrowserCompatibility()
```

## GPU Detection Features

Additional utilities for WebGL and graphics detection:

```typescript
import {
  guessBackendFromAngle,
  guessBackendFromWgpu,
  extractGpuName
} from '@/lib/utils/ua'

// Extract GPU information from WebGL renderer string
const renderer = gl.getParameter(gl.RENDERER)
const gpuName = extractGpuName(renderer)
const backend = guessBackendFromAngle(renderer)

console.log(`GPU: ${gpuName}, Backend: ${backend}`)
```

## API Reference

### Types

```typescript
interface BrowserOS {
  browser: string  // e.g., "Chrome 120.0.0.0"
  os: string      // e.g., "Windows 10 (64-bit)"
}
```

### Functions

| Function | Return Type | Description |
|----------|------------|-------------|
| `detectBrowserOs()` | `Promise<BrowserOS>` | Async detection using Client Hints |
| `detectBrowserOsSync()` | `BrowserOS` | Synchronous detection using UA |
| `isMobile()` | `boolean` | Check if mobile device |
| `getBrowserName()` | `string` | Get browser name only |
| `getOSName()` | `string` | Get OS name only |

## Error Handling

The utility includes comprehensive error handling:

- Returns sensible defaults when detection fails
- Logs warnings for debugging
- Never throws exceptions in production

## Performance

- Client Hints detection: ~1-2ms
- User-Agent parsing: <1ms
- No external dependencies
- Lightweight and fast

## Browser Compatibility

The utility works in all modern browsers:
- Chrome 85+
- Firefox 79+
- Safari 14+
- Edge 85+

## Files Structure

```
lib/utils/
├── ua.ts                     # Main detection utility
├── ua-test.ts               # Usage examples
├── device-info-example.tsx  # React components and hooks
└── README.md                # This documentation
```

## Integration

Import from the main utils file:

```typescript
import { detectBrowserOs, type BrowserOS } from '@/lib/utils'
```

Or import directly:

```typescript
import { detectBrowserOs, type BrowserOS } from '@/lib/utils/ua'
```