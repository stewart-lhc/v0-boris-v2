/**
 * Browser and OS detection utility using modern User-Agent Client Hints API
 * with fallback to traditional User-Agent parsing
 */

export interface BrowserOS {
  browser: string;
  os: string;
}

interface NavigatorUAData {
  brands: Array<{ brand: string; version: string }>;
  mobile: boolean;
  platform: string;
  getHighEntropyValues(hints: string[]): Promise<{
    architecture?: string;
    bitness?: string;
    model?: string;
    platform?: string;
    platformVersion?: string;
    uaFullVersion?: string;
    fullVersionList?: Array<{ brand: string; version: string }>;
  }>;
}

declare global {
  interface Navigator {
    userAgentData?: NavigatorUAData;
  }
}

/**
 * Detects browser and operating system information
 * @returns Promise<BrowserOS> containing browser and OS information
 */
export async function detectBrowserOs(): Promise<BrowserOS> {
  try {
    // Try modern User-Agent Client Hints API first
    if (typeof navigator !== 'undefined' && navigator.userAgentData) {
      return await detectWithClientHints(navigator.userAgentData);
    }

    // Fallback to traditional User-Agent parsing
    if (typeof navigator !== 'undefined' && navigator.userAgent) {
      return detectWithUserAgent(navigator.userAgent);
    }

    // Server-side or no navigator available
    return getDefaultBrowserOS();
  } catch (error) {
    console.warn('Error detecting browser/OS:', error);
    return getDefaultBrowserOS();
  }
}

/**
 * Synchronous version for cases where async is not suitable
 * Uses only traditional User-Agent parsing
 */
export function detectBrowserOsSync(): BrowserOS {
  try {
    if (typeof navigator !== 'undefined' && navigator.userAgent) {
      return detectWithUserAgent(navigator.userAgent);
    }
    return getDefaultBrowserOS();
  } catch (error) {
    console.warn('Error detecting browser/OS sync:', error);
    return getDefaultBrowserOS();
  }
}

/**
 * Detects browser and OS using User-Agent Client Hints API
 */
async function detectWithClientHints(uaData: NavigatorUAData): Promise<BrowserOS> {
  try {
    // Get high entropy values for more detailed information
    const highEntropy = await uaData.getHighEntropyValues([
      'architecture',
      'bitness',
      'model',
      'platform',
      'platformVersion',
      'uaFullVersion',
      'fullVersionList'
    ]);

    // Detect browser from brands or fullVersionList
    const browser = detectBrowserFromBrands(
      highEntropy.fullVersionList || uaData.brands
    );

    // Detect OS from platform information
    const os = detectOSFromPlatform(
      highEntropy.platform || uaData.platform,
      highEntropy.platformVersion,
      uaData.mobile
    );

    return { browser, os };
  } catch (error) {
    console.warn('Error with Client Hints, falling back to basic detection:', error);

    // Fallback to basic Client Hints data
    const browser = detectBrowserFromBrands(uaData.brands);
    const os = detectOSFromPlatform(uaData.platform, undefined, uaData.mobile);

    return { browser, os };
  }
}

/**
 * Detects browser from Client Hints brands array
 */
function detectBrowserFromBrands(brands: Array<{ brand: string; version: string }>): string {
  if (!brands || brands.length === 0) {
    return 'Unknown Browser';
  }

  // Priority order for browser detection
  const browserPatterns = [
    { pattern: /Microsoft Edge/i, name: 'Edge' },
    { pattern: /Google Chrome/i, name: 'Chrome' },
    { pattern: /Chromium/i, name: 'Chromium' },
    { pattern: /Opera/i, name: 'Opera' },
    { pattern: /Firefox/i, name: 'Firefox' },
    { pattern: /Safari/i, name: 'Safari' }
  ];

  for (const { pattern, name } of browserPatterns) {
    const brand = brands.find(b => pattern.test(b.brand));
    if (brand) {
      return `${name} ${brand.version}`;
    }
  }

  // Return the first meaningful brand
  const meaningfulBrand = brands.find(b =>
    !b.brand.includes('Not') &&
    !b.brand.includes('Brand') &&
    b.brand.trim() !== ''
  );

  return meaningfulBrand ?
    `${meaningfulBrand.brand} ${meaningfulBrand.version}` :
    'Unknown Browser';
}

/**
 * Detects OS from Client Hints platform information
 */
function detectOSFromPlatform(
  platform: string = '',
  platformVersion?: string,
  mobile?: boolean
): string {
  const version = platformVersion ? ` ${platformVersion}` : '';

  switch (platform.toLowerCase()) {
    case 'windows':
      return `Windows${version}`;
    case 'macos':
      return `macOS${version}`;
    case 'linux':
      return `Linux${version}`;
    case 'android':
      return `Android${version}`;
    case 'ios':
      return `iOS${version}`;
    case 'chrome os':
    case 'chromeos':
      return `Chrome OS${version}`;
    default:
      // Fallback based on mobile flag
      if (mobile) {
        return platform ? `${platform}${version} (Mobile)` : 'Mobile OS';
      }
      return platform ? `${platform}${version}` : 'Unknown OS';
  }
}

/**
 * Detects browser and OS using traditional User-Agent string
 */
function detectWithUserAgent(userAgent: string): BrowserOS {
  const browser = detectBrowserFromUA(userAgent);
  const os = detectOSFromUA(userAgent);
  return { browser, os };
}

/**
 * Detects browser from User-Agent string
 */
function detectBrowserFromUA(userAgent: string): string {
  // Edge (Chromium-based) - must be before Chrome
  if (/Edg\//.test(userAgent)) {
    const version = userAgent.match(/Edg\/([0-9.]+)/)?.[1] || '';
    return `Edge ${version}`;
  }

  // Chrome - must be before Safari
  if (/Chrome\//.test(userAgent) && !/Chromium\//.test(userAgent)) {
    const version = userAgent.match(/Chrome\/([0-9.]+)/)?.[1] || '';
    return `Chrome ${version}`;
  }

  // Firefox
  if (/Firefox\//.test(userAgent)) {
    const version = userAgent.match(/Firefox\/([0-9.]+)/)?.[1] || '';
    return `Firefox ${version}`;
  }

  // Safari - must be after Chrome check
  if (/Safari\//.test(userAgent) && !/Chrome\//.test(userAgent)) {
    const version = userAgent.match(/Version\/([0-9.]+)/)?.[1] ||
                   userAgent.match(/Safari\/([0-9.]+)/)?.[1] || '';
    return `Safari ${version}`;
  }

  // Opera
  if (/Opera\//.test(userAgent) || /OPR\//.test(userAgent)) {
    const version = userAgent.match(/(?:Opera\/|OPR\/)([0-9.]+)/)?.[1] || '';
    return `Opera ${version}`;
  }

  // Internet Explorer
  if (/MSIE/.test(userAgent) || /Trident\//.test(userAgent)) {
    const version = userAgent.match(/(?:MSIE |rv:)([0-9.]+)/)?.[1] || '';
    return `Internet Explorer ${version}`;
  }

  // Chromium
  if (/Chromium\//.test(userAgent)) {
    const version = userAgent.match(/Chromium\/([0-9.]+)/)?.[1] || '';
    return `Chromium ${version}`;
  }

  return 'Unknown Browser';
}

/**
 * Detects OS from User-Agent string
 */
function detectOSFromUA(userAgent: string): string {
  // Windows
  if (/Windows NT/.test(userAgent)) {
    const versionMap: Record<string, string> = {
      '10.0': '10',
      '6.3': '8.1',
      '6.2': '8',
      '6.1': '7',
      '6.0': 'Vista',
      '5.2': 'XP x64',
      '5.1': 'XP',
      '5.0': '2000'
    };

    const ntVersion = userAgent.match(/Windows NT ([0-9.]+)/)?.[1] || '';
    const windowsVersion = versionMap[ntVersion] || ntVersion;

    // Detect architecture
    const arch = /WOW64|Win64|x64/.test(userAgent) ? ' (64-bit)' : ' (32-bit)';

    return `Windows ${windowsVersion}${arch}`;
  }

  // macOS/Mac OS X
  if (/Mac OS X/.test(userAgent)) {
    const version = userAgent.match(/Mac OS X ([0-9_]+)/)?.[1]?.replace(/_/g, '.') || '';

    // Convert version to macOS naming
    const majorVersion = parseInt(version.split('.')[1] || '0');
    let osName = 'macOS';

    if (majorVersion >= 12) {
      osName = 'macOS'; // macOS 10.12+ (Sierra and later)
    } else if (majorVersion >= 8) {
      osName = 'OS X'; // OS X 10.8-10.11
    } else {
      osName = 'Mac OS X'; // Mac OS X 10.7 and earlier
    }

    return `${osName} ${version}`;
  }

  // iOS
  if (/iPhone|iPad|iPod/.test(userAgent)) {
    const version = userAgent.match(/OS ([0-9_]+)/)?.[1]?.replace(/_/g, '.') || '';
    const device = /iPhone/.test(userAgent) ? 'iPhone' :
                  /iPad/.test(userAgent) ? 'iPad' : 'iPod';
    return `iOS ${version} (${device})`;
  }

  // Android
  if (/Android/.test(userAgent)) {
    const version = userAgent.match(/Android ([0-9.]+)/)?.[1] || '';
    const model = userAgent.match(/Android[^;]*;[^)]*\) ([^)]*)/)?.[1] || '';
    return model ? `Android ${version} (${model})` : `Android ${version}`;
  }

  // Linux
  if (/Linux/.test(userAgent)) {
    const isUbuntu = /Ubuntu/.test(userAgent);
    const arch = /x86_64|amd64/.test(userAgent) ? ' (64-bit)' :
                /i686|i386/.test(userAgent) ? ' (32-bit)' : '';

    if (isUbuntu) {
      return `Ubuntu Linux${arch}`;
    }

    return `Linux${arch}`;
  }

  // Chrome OS
  if (/CrOS/.test(userAgent)) {
    const version = userAgent.match(/CrOS [^ ]+ ([0-9.]+)/)?.[1] || '';
    return `Chrome OS ${version}`;
  }

  // FreeBSD
  if (/FreeBSD/.test(userAgent)) {
    const version = userAgent.match(/FreeBSD ([0-9.]+)/)?.[1] || '';
    return `FreeBSD ${version}`;
  }

  // Other Unix-like systems
  if (/X11/.test(userAgent)) {
    return 'Unix-like OS';
  }

  return 'Unknown OS';
}

/**
 * Returns default browser/OS when detection fails
 */
function getDefaultBrowserOS(): BrowserOS {
  return {
    browser: 'Unknown Browser',
    os: 'Unknown OS'
  };
}

/**
 * Utility function to check if the current environment is mobile
 */
export function isMobile(): boolean {
  try {
    // Check Client Hints first
    if (typeof navigator !== 'undefined' && navigator.userAgentData) {
      return navigator.userAgentData.mobile;
    }

    // Fallback to User-Agent
    if (typeof navigator !== 'undefined' && navigator.userAgent) {
      return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    return false;
  } catch (error) {
    return false;
  }
}

/**
 * Utility function to get simple browser name (without version)
 */
export function getBrowserName(): string {
  const { browser } = detectBrowserOsSync();
  return browser.split(' ')[0];
}

/**
 * Utility function to get simple OS name (without version)
 */
export function getOSName(): string {
  const { os } = detectBrowserOsSync();
  return os.split(' ')[0];
}

/**
 * Guess graphics backend from ANGLE renderer string
 * Parses typical ANGLE strings to determine the underlying graphics API
 */
export function guessBackendFromAngle(renderer: string): string | undefined {
  // Typical string: "ANGLE (NVIDIA GeForce RTX 3070 Direct3D11 vs_5_0 ps_5_0)"
  const angleMatch = /ANGLE \((.*)\)/.exec(renderer);
  if (!angleMatch) return undefined;

  const inside = angleMatch[1];

  if (/Direct3D12|D3D12/i.test(inside)) return 'ANGLE-D3D12';
  if (/Direct3D11|D3D11/i.test(inside)) return 'ANGLE-D3D11';
  if (/Direct3D/i.test(inside)) return 'ANGLE-D3D';
  if (/Vulkan/i.test(inside)) return 'ANGLE-Vulkan';
  if (/Metal/i.test(inside)) return 'ANGLE-Metal';
  if (/OpenGL ES/i.test(inside)) return 'ANGLE-OpenGL ES';
  if (/OpenGL/i.test(inside)) return 'ANGLE-OpenGL';

  return 'ANGLE';
}

/**
 * Guess graphics backend from WebGPU environment
 * Infers the likely backend based on platform and user agent
 */
export function guessBackendFromWgpu(): string | undefined {
  const { os } = detectBrowserOsSync();

  // macOS and iOS typically use Metal
  if (os.includes('macOS') || os.includes('iOS')) {
    return 'Metal';
  }

  // Windows typically uses D3D12
  if (os.includes('Windows')) {
    return 'D3D12';
  }

  // Linux and ChromeOS may use Vulkan
  if (os.includes('Linux') || os.includes('Chrome OS')) {
    return 'Vulkan';
  }

  // Android typically uses Vulkan
  if (os.includes('Android')) {
    return 'Vulkan';
  }

  return undefined;
}

/**
 * Extract GPU name from renderer string
 * Attempts to parse GPU model from various renderer string formats
 */
export function extractGpuName(renderer?: string): string | undefined {
  if (!renderer) return undefined;

  // ANGLE format: Handle nested parentheses with manual parsing
  if (renderer.startsWith('ANGLE')) {
    const angleContent = extractAngleContent(renderer);
    if (angleContent) {
      let content = angleContent.trim();

      // Special handling for Intel's duplicate prefix format: "Intel, Intel(R)..."
      if (content.startsWith('Intel,')) {
        content = content.replace(/^Intel,\s*/, '');
      }

      // Clean technical details while preserving vendor information
      return content
        .split(/\s+(?:Direct3D\d*|OpenGL|Vulkan|Metal|ANGLE)\b/)[0]
        .replace(/\s*\([^)]*\)/g, '') // Remove technical parameters
        .replace(/,\s*(?:D3D|ANGLE)\w*$/, '') // Remove trailing API info
        .trim();
    }
  }

  // Direct format: "NVIDIA GeForce RTX 3070"
  if (renderer.includes('NVIDIA') || renderer.includes('AMD') || renderer.includes('Intel') || renderer.includes('Apple')) {
    // Remove common suffixes and technical details
    const cleaned = renderer
      .replace(/\s+Direct3D.*$/, '')
      .replace(/\s+OpenGL.*$/, '')
      .replace(/\s+vs_\d+.*$/, '')
      .replace(/\s+\([^)]+\)$/, '')
      .trim();

    return cleaned;
  }

  return renderer;
}

/**
 * Extract content from ANGLE parentheses, handling nested parentheses correctly
 */
function extractAngleContent(renderer: string): string | null {
  if (!renderer.startsWith('ANGLE')) return null;

  const startIndex = renderer.indexOf('(');
  if (startIndex === -1) return null;

  let depth = 0;
  for (let i = startIndex + 1; i < renderer.length; i++) {
    if (renderer[i] === '(') {
      depth++;
    } else if (renderer[i] === ')') {
      if (depth === 0) {
        return renderer.substring(startIndex + 1, i);
      }
      depth--;
    }
  }

  return null;
}