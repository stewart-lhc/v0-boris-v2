import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },

  // Performance optimizations
  swcMinify: true, // Use SWC for faster minification
  productionBrowserSourceMaps: false, // Disable source maps in production

  compiler: {
    // Remove console.log in production except errors/warnings
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  experimental: {
    // Optimize package imports to reduce bundle size
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-accordion',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
    ],
  },

  images: {
    // Enable image optimization with sharp
    unoptimized: false,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Cache headers for static assets
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/image/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  // Webpack optimizations for mobile
  webpack: (config, { isServer, dev }) => {
    // Only apply optimizations in production build
    if (!isServer && !dev) {
      config.optimization = {
        ...config.optimization,
        usedExports: true,
        sideEffects: false,
        // Tree-shaking improvements
        providedExports: true,
        innerGraph: true,
        // Split chunks for better caching and parallel loading
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            default: false,
            vendors: false,
            // Framework chunk (React, Next.js)
            framework: {
              name: 'framework',
              chunks: 'all',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler|next)[\\/]/,
              priority: 40,
              enforce: true,
            },
            // UI libraries chunk
            lib: {
              test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
              name: 'lib',
              priority: 30,
              reuseExistingChunk: true,
            },
            // Common modules used across pages
            commons: {
              name: 'commons',
              minChunks: 2,
              priority: 20,
            },
          },
        },
        // Minimize runtime chunk size
        runtimeChunk: {
          name: 'runtime',
        },
      };

      // Remove polyfills for modern browsers
      config.resolve.alias = {
        ...config.resolve.alias,
        // Prevent core-js polyfills
        'core-js': false,
        'regenerator-runtime': false,
      };
    }
    return config;
  },
}

export default withNextIntl(nextConfig);