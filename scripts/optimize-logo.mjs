import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = join(__dirname, '..', 'public');

async function optimizeLogo() {
  const logoPath = join(publicDir, 'logo.png');

  console.log('Creating optimized logo variants...');

  // Create 32x32 WebP (for header/footer)
  await sharp(logoPath)
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90 })
    .toFile(join(publicDir, 'logo-32.webp'));
  console.log('✓ Created logo-32.webp');

  // Create 32x32 AVIF (for header/footer)
  await sharp(logoPath)
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .avif({ quality: 80 })
    .toFile(join(publicDir, 'logo-32.avif'));
  console.log('✓ Created logo-32.avif');

  // Create 192x192 WebP (for PWA/larger displays)
  await sharp(logoPath)
    .resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90 })
    .toFile(join(publicDir, 'logo-192.webp'));
  console.log('✓ Created logo-192.webp');

  // Create 192x192 AVIF (for PWA/larger displays)
  await sharp(logoPath)
    .resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .avif({ quality: 80 })
    .toFile(join(publicDir, 'logo-192.avif'));
  console.log('✓ Created logo-192.avif');

  // Create optimized 32x32 PNG fallback
  await sharp(logoPath)
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toFile(join(publicDir, 'logo-32.png'));
  console.log('✓ Created logo-32.png');

  console.log('\n✨ All logo variants created successfully!');
}

optimizeLogo().catch(console.error);