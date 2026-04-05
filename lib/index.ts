/**
 * Enhanced utils exports with user agent detection
 * Re-exports all utilities from the main utils and ua modules
 */

// Main utilities
export { cn } from './utils'

// User agent detection utilities
export {
  detectBrowserOs,
  detectBrowserOsSync,
  isMobile,
  getBrowserName,
  getOSName,
  type BrowserOS
} from './utils/ua'