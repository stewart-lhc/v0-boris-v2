/**
 * WebGPU Canvas Configuration Tests
 *
 * Test suite to verify WebGPU utilities work correctly across different environments.
 * Run these tests to ensure the implementation handles edge cases properly.
 */

import {
  configureCanvas,
  guessBackendFromWgpu,
  guessBackendFromAngle,
  detectGraphicsBackend,
  initializeWebGPUCanvas,
  getGraphicsInfo,
  setupHighPerformanceCanvas,
  type CanvasConfig,
  type GraphicsBackend
} from './index';

/**
 * Test backend detection with various ANGLE renderer strings
 */
export function testAngleDetection() {
  const testCases: Array<{ input: string; expected: GraphicsBackend }> = [
    {
      input: 'ANGLE (NVIDIA GeForce RTX 3080, or similar) Direct3D11 vs_5_0 ps_5_0, D3D11',
      expected: 'D3D11'
    },
    {
      input: 'ANGLE (NVIDIA GeForce RTX 4090) Direct3D12 vs_6_0 ps_6_0',
      expected: 'D3D12'
    },
    {
      input: 'ANGLE (Apple, Apple M1 Pro, OpenGL 4.1)',
      expected: 'OpenGL'
    },
    {
      input: 'ANGLE (Intel(R) UHD Graphics 630) Vulkan',
      expected: 'Vulkan'
    },
    {
      input: 'ANGLE (AMD Radeon RX 6800 XT) Direct3D11 vs_5_0 ps_5_0',
      expected: 'D3D11'
    },
    {
      input: 'Mesa DRI Intel(R) UHD Graphics (Comet Lake 3x8 GT2)',
      expected: 'OpenGL'
    },
    {
      input: '',
      expected: 'Unknown'
    },
    {
      input: 'Some unknown renderer string',
      expected: 'Unknown'
    }
  ];

  console.log('Testing ANGLE detection:');

  for (const testCase of testCases) {
    const result = guessBackendFromAngle(testCase.input);
    const status = result === testCase.expected ? '✅' : '❌';
    console.log(`${status} "${testCase.input}" → ${result} (expected: ${testCase.expected})`);
  }
}

/**
 * Test platform-based backend detection
 */
export function testPlatformDetection() {
  console.log('Platform detection test:');

  const backend = guessBackendFromWgpu();
  const platform = navigator.platform.toLowerCase();
  const userAgent = navigator.userAgent.toLowerCase();

  console.log(`Platform: ${navigator.platform}`);
  console.log(`User Agent: ${navigator.userAgent}`);
  console.log(`Detected Backend: ${backend}`);

  // Validate detection makes sense
  let expectedBackends: GraphicsBackend[] = [];

  if (platform.includes('mac') || userAgent.includes('macintosh')) {
    expectedBackends = ['Metal'];
  } else if (platform.includes('win') || userAgent.includes('windows')) {
    expectedBackends = ['D3D11', 'D3D12'];
  } else if (platform.includes('linux') || userAgent.includes('linux')) {
    expectedBackends = ['Vulkan', 'OpenGL'];
  }

  if (expectedBackends.length > 0) {
    const isValid = expectedBackends.includes(backend);
    console.log(`${isValid ? '✅' : '❌'} Detection result is ${isValid ? 'valid' : 'unexpected'} for platform`);
  } else {
    console.log('⚠️  Unknown platform, cannot validate detection');
  }
}

/**
 * Test comprehensive backend detection
 */
export function testComprehensiveDetection() {
  console.log('Comprehensive detection test:');

  // Test with mock ANGLE renderer
  const mockRenderer = 'ANGLE (NVIDIA GeForce RTX 3080) Direct3D11 vs_5_0 ps_5_0';
  const detection = detectGraphicsBackend(mockRenderer);

  console.log(`Mock ANGLE: "${mockRenderer}"`);
  console.log(`Detected: ${detection.backend} (${detection.confidence} confidence)`);
  console.log(`Sources: ${detection.sources.join(', ')}`);

  // Test without ANGLE data
  const noAngleDetection = detectGraphicsBackend();
  console.log(`\nNo ANGLE data:`);
  console.log(`Detected: ${noAngleDetection.backend} (${noAngleDetection.confidence} confidence)`);
  console.log(`Sources: ${noAngleDetection.sources.join(', ')}`);
}

/**
 * Test WebGPU availability and initialization
 */
export async function testWebGPUAvailability() {
  console.log('WebGPU availability test:');

  if (!navigator.gpu) {
    console.log('❌ WebGPU not available in this browser');
    return false;
  }

  console.log('✅ WebGPU API is available');

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      console.log('❌ No WebGPU adapter available');
      return false;
    }

    console.log('✅ WebGPU adapter available');

    // Get adapter info if available
    try {
      const info = await adapter.requestAdapterInfo();
      console.log(`Adapter Info:`);
      console.log(`  Vendor: ${info.vendor}`);
      console.log(`  Device: ${info.device}`);
      console.log(`  Architecture: ${info.architecture}`);
      console.log(`  Description: ${info.description}`);
    } catch (error) {
      console.log('⚠️  Adapter info not available');
    }

    try {
      const device = await adapter.requestDevice();
      console.log('✅ WebGPU device available');
      return true;
    } catch (error) {
      console.log('❌ Failed to create WebGPU device:', error);
      return false;
    }
  } catch (error) {
    console.log('❌ WebGPU adapter request failed:', error);
    return false;
  }
}

/**
 * Test canvas configuration if WebGPU is available
 */
export async function testCanvasConfiguration() {
  console.log('Canvas configuration test:');

  if (!navigator.gpu) {
    console.log('❌ Skipping canvas test - WebGPU not available');
    return;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  try {
    const config = await initializeWebGPUCanvas(canvas);
    if (config) {
      console.log('✅ Canvas configured successfully');
      console.log(`Format: ${config.format}`);
      console.log(`Context type: ${config.context.constructor.name}`);
    } else {
      console.log('❌ Canvas configuration failed');
    }
  } catch (error) {
    console.log('❌ Canvas configuration error:', error);
  }
}

/**
 * Test graphics info gathering
 */
export function testGraphicsInfo() {
  console.log('Graphics info test:');

  try {
    const info = getGraphicsInfo();
    console.log(`Backend: ${info.backend}`);
    console.log(`Confidence: ${info.confidence}`);
    console.log('Details:');
    console.log(`  Platform: ${info.details.platform}`);
    console.log(`  WebGPU Supported: ${info.details.webgpuSupported}`);
    console.log(`  ANGLE Renderer: ${info.details.angleRenderer || 'Not available'}`);
    console.log(`  Sources: ${info.details.sources.join(', ')}`);
  } catch (error) {
    console.log('❌ Graphics info test failed:', error);
  }
}

/**
 * Run all tests
 */
export async function runAllTests() {
  console.log('='.repeat(50));
  console.log('WebGPU Canvas Configuration Test Suite');
  console.log('='.repeat(50));

  testAngleDetection();
  console.log();

  testPlatformDetection();
  console.log();

  testComprehensiveDetection();
  console.log();

  await testWebGPUAvailability();
  console.log();

  await testCanvasConfiguration();
  console.log();

  testGraphicsInfo();
  console.log();

  console.log('='.repeat(50));
  console.log('Test suite completed');
  console.log('='.repeat(50));
}

// Export for browser console testing
if (typeof window !== 'undefined') {
  (window as any).testWebGPU = {
    runAllTests,
    testAngleDetection,
    testPlatformDetection,
    testComprehensiveDetection,
    testWebGPUAvailability,
    testCanvasConfiguration,
    testGraphicsInfo
  };
}