import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/:locale/leaderboard/:preset/:deviceType.md',
        destination: '/:locale/leaderboard/:preset/:deviceType/markdown',
      },
    ];
  },

  // Unified Webpack optimization configuration
  webpack: (config, { isServer, dev }) => {
    // Only apply optimizations in production client build
    if (!isServer && !dev) {
      config.optimization = {
        ...config.optimization,
        // Tree-shaking improvements
        usedExports: true,
        sideEffects: false,
        providedExports: true,
        innerGraph: true,
        // Optimized chunk splitting strategy
        splitChunks: {
          chunks: 'all',
          minSize: 20000,
          maxSize: 244000,
          cacheGroups: {
            // Framework chunk (React, Next.js) - highest priority
            framework: {
              name: 'framework',
              chunks: 'all',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler|next)[\\/]/,
              priority: 50,
              enforce: true,
            },
            // Three.js chunk (if used)
            three: {
              test: /[\\/]node_modules[\\/](three|@react-three)[\\/]/,
              name: 'three',
              priority: 40,
              chunks: 'all',
            },
            // UI libraries chunk (Radix UI, Lucide)
            ui: {
              test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
              name: 'ui',
              priority: 30,
              chunks: 'all',
              reuseExistingChunk: true,
            },
            // Remaining vendor modules
            vendors: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              priority: 10,
              chunks: 'all',
              reuseExistingChunk: true,
            },
            // Common modules used across pages
            commons: {
              name: 'commons',
              minChunks: 2,
              priority: 5,
              reuseExistingChunk: true,
            },
            default: {
              minChunks: 2,
              priority: -20,
              reuseExistingChunk: true,
            },
          },
        },
        // Minimize runtime chunk size
        runtimeChunk: {
          name: 'runtime',
        },
      };

      // Remove polyfills for modern browsers (optional - reduces bundle size)
      config.resolve.alias = {
        ...config.resolve.alias,
        'core-js': false,
        'regenerator-runtime': false,
      };
    }

    return config;
  },

  // TypeScript configuration
  typescript: {
    // ignoreBuildErrors: false, // Enable checking in development
  },

  // ESLint configuration
  eslint: {
    // ignoreDuringBuilds: false, // Enable checking in development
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
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      '@radix-ui/react-toast',
      'date-fns',
    ],

    // Enable webpack bundle analyzer
    webpackBuildWorker: true,

    // Enable server components for better performance
    serverComponentsExternalPackages: ['sharp', 'canvas'],
  },

  images: {
    // Enable image optimization with sharp
    unoptimized: false,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [32, 64, 128, 256],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7 days cache
    dangerouslyAllowSVG: false,
    // Custom loader for Edge optimization
    loader: 'custom',
    loaderFile: './lib/image-loader.js',
  },

  // Cache headers for static assets - Edge optimization
  async headers() {
    return [
      // Security headers
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none';",
          },
        ],
      },
      // Static assets - long-term immutable cache (1 year)
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|woff|woff2|ttf|eot)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable, s-maxage=31536000, stale-while-revalidate=86400',
          },
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Next.js static files
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable, s-maxage=31536000',
          },
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Optimized images cache (7 days)
      {
        source: '/_next/image/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, s-maxage=604800, stale-while-revalidate=86400',
          },
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, max-age=604800',
          },
        ],
      },
      // CDN data files - medium cache (7 days)
      {
        source: '/cdn/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, s-maxage=604800, stale-while-revalidate=3600',
          },
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, max-age=604800',
          },
        ],
      },
      // HTML pages - short cache (1 hour) with stale-while-revalidate
      {
        source: '/(en|zh-CN|ja|es|it|de|fr|pt|pl|ru|hi|ko|ar|vi)/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=300',
          },
        ],
      },
      // Root page
      {
        source: '/',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=300',
          },
        ],
      },
      // API routes - no cache
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
