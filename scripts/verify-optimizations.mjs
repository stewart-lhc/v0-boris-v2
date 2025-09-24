#!/usr/bin/env node

import { readFileSync, statSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('\n🔍 Verifying Performance Optimizations...\n');

// Check 1: Optimized images exist
console.log('1. Checking optimized image variants...');
const imageVariants = [
  'public/logo-32.avif',
  'public/logo-32.webp',
  'public/logo-32.png',
  'public/logo-192.avif',
  'public/logo-192.webp'
];

let allImagesExist = true;
imageVariants.forEach(path => {
  const fullPath = join(rootDir, path);
  const exists = existsSync(fullPath);
  const size = exists ? (statSync(fullPath).size / 1024).toFixed(1) : 'N/A';
  console.log(`   ${exists ? '✓' : '✗'} ${path} (${size} KB)`);
  if (!exists) allImagesExist = false;
});

// Check 2: Browserslist config
console.log('\n2. Checking browserslist config...');
const browserslistPath = join(rootDir, '.browserslistrc');
if (existsSync(browserslistPath)) {
  console.log('   ✓ .browserslistrc exists');
} else {
  console.log('   ✗ .browserslistrc missing');
}

// Check 3: Next.js config
console.log('\n3. Checking Next.js configuration...');
const nextConfigPath = join(rootDir, 'next.config.mjs');
const nextConfig = readFileSync(nextConfigPath, 'utf-8');

const checks = [
  { name: 'Image optimization enabled', pattern: /unoptimized:\s*false/ },
  { name: 'AVIF format configured', pattern: /image\/avif/ },
  { name: 'WebP format configured', pattern: /image\/webp/ },
  { name: 'Cache headers present', pattern: /async headers\(\)/ },
  { name: 'Immutable cache strategy', pattern: /immutable/ },
];

checks.forEach(({ name, pattern }) => {
  const passed = pattern.test(nextConfig);
  console.log(`   ${passed ? '✓' : '✗'} ${name}`);
});

// Check 4: Layout deferred scripts
console.log('\n4. Checking third-party script optimization...');
const layoutPath = join(rootDir, 'app/layout.tsx');
const layoutContent = readFileSync(layoutPath, 'utf-8');

const scriptChecks = [
  { name: 'Google Analytics deferred', pattern: /defer[\s\S]*?googletagmanager/ },
  { name: 'Google AdSense deferred', pattern: /defer[\s\S]*?adsbygoogle/ },
  { name: 'No blocking async scripts', pattern: /async[\s\S]*?googletagmanager/, inverse: true },
];

scriptChecks.forEach(({ name, pattern, inverse }) => {
  const passed = inverse ? !pattern.test(layoutContent) : pattern.test(layoutContent);
  console.log(`   ${passed ? '✓' : '✗'} ${name}`);
});

// Check 5: Optimized logo component usage
console.log('\n5. Checking OptimizedLogo component usage...');
const headerPath = join(rootDir, 'components/header.tsx');
const footerPath = join(rootDir, 'components/footer.tsx');
const headerContent = readFileSync(headerPath, 'utf-8');
const footerContent = readFileSync(footerPath, 'utf-8');

const usageChecks = [
  { name: 'Header uses OptimizedLogo', content: headerContent, pattern: /OptimizedLogo/ },
  { name: 'Footer uses OptimizedLogo', content: footerContent, pattern: /OptimizedLogo/ },
  { name: 'Header no direct logo.png', content: headerContent, pattern: /src="\/logo\.png"/, inverse: true },
  { name: 'Footer no direct logo.png', content: footerContent, pattern: /src="\/logo\.png"/, inverse: true },
];

usageChecks.forEach(({ name, content, pattern, inverse }) => {
  const passed = inverse ? !pattern.test(content) : pattern.test(content);
  console.log(`   ${passed ? '✓' : '✗'} ${name}`);
});

// Summary
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('✨ Verification Complete!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

// File sizes comparison
console.log('📊 Image Size Comparison:');
const originalSize = statSync(join(rootDir, 'public/logo.png')).size / 1024;
const optimizedSize = statSync(join(rootDir, 'public/logo-32.webp')).size / 1024;
const savings = ((originalSize - optimizedSize) / originalSize * 100).toFixed(1);
console.log(`   Original:  ${originalSize.toFixed(1)} KB`);
console.log(`   Optimized: ${optimizedSize.toFixed(1)} KB`);
console.log(`   Savings:   ${savings}%\n`);