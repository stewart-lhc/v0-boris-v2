import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Webpack optimization for bundle size reduction
  webpack: (config, { isServer, dev }) => {
    // Optimize bundle splitting
    if (!dev && !isServer) {
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          chunks: 'all',
          minSize: 20000,
          maxSize: 244000,
          cacheGroups: {
            default: {
              minChunks: 2,
              priority: -20,
              reuseExistingChunk: true,
            },
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              priority: -10,
              chunks: 'all',
            },
            ui: {
              test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)/,
              name: 'ui',
              priority: 20,
              chunks: 'all',
            },
            three: {
              test: /[\\/]node_modules[\\/](three|@react-three)/,
              name: 'three',
              priority: 30,
              chunks: 'all',
            },
          },
        },
      }
    }

    // Reduce bundle size with aliases
    config.resolve.alias = {
      ...config.resolve.alias,
      '@radix-ui/react-accordion': '@radix-ui/react-accordion/dist/index.js',
      '@radix-ui/react-dialog': '@radix-ui/react-dialog/dist/index.js',
      '@radix-ui/react-dropdown-menu': '@radix-ui/react-dropdown-menu/dist/index.js',
      '@radix-ui/react-select': '@radix-ui/react-select/dist/index.js',
      '@radix-ui/react-tabs': '@radix-ui/react-tabs/dist/index.js',
      '@radix-ui/react-toast': '@radix-ui/react-toast/dist/index.js',
    }

    return config
  },
  // Temporarily keep TypeScript warnings for development, but allow build
  typescript: {
    // ignoreBuildErrors: false, // Enable checking in development
  },

  // Keep ESLint for code quality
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
      'recharts',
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
    deviceSizes: [640, 828, 1200, 1920], // 减少设备尺寸变体
    imageSizes: [32, 64, 128, 256], // 减少图片尺寸变体
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7天缓存
    dangerouslyAllowSVG: false,
    // 自定义loader以优化Edge Requests
    loader: 'custom',
    loaderFile: './lib/image-loader.js',
  },

  // Cache headers for static assets - 优化Edge Requests
  async headers() {
    return [
      // 静态资源 - 长期缓存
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
      // Next.js静态文件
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
      // 图片优化缓存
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
      // 数据文件 - 中期缓存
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
      // HTML页面 - 短期缓存
      {
        source: '/(en|zh-CN|ja|es|it|de|fr|pt|pl|ru|hi)/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=300',
          },
        ],
      },
      // 根页面
      {
        source: '/',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=300',
          },
        ],
      },
      // API路由 - 默认不缓存，除非特别指定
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