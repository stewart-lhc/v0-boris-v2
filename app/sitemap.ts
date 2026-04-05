import { MetadataRoute } from 'next'
import { locales } from '@/i18n'
import { deviceEntries } from '@/lib/data/devices-data'
import { toGpuSlug } from '@/lib/utils/gpu-slug'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.volumeshader.dev'

  // 静态时间戳 - 只在内容实际变化时更新
  // SEO关键：不要使用动态时间戳，会让Google误以为每次页面都更新
  const PAGE_LAST_MODIFIED: Record<string, string> = {
    '': '2025-10-15T00:00:00Z',           // 主页 - 英雄内容
    '/gpu-test': '2025-10-20T00:00:00Z',  // GPU测试 - 着色器逻辑
    '/how-to-use': '2025-10-10T00:00:00Z', // 使用教程
    '/devices': '2025-10-18T00:00:00Z',   // 设备列表 - 基准测试结果
    '/privacy': '2025-09-01T00:00:00Z',   // 隐私政策 - 很少变化
    '/leaderboard-gpus': '2025-11-27T00:00:00Z', // GPU排行榜 - 今日新增
    '/glossary': '2025-11-27T00:00:00Z',   // 术语表 - 今日新增
    '/faq': '2025-12-05T00:00:00Z',        // FAQ 独立页面
    '/methodology': '2025-12-05T00:00:00Z', // 方法学页面
  }

  // Add leaderboard last modified dates (all set to implementation date)
  const leaderboardDate = '2025-10-25T00:00:00Z'
  const presetsComb = ['ultralow', 'low', 'balanced', 'high', 'veryhigh']
  const deviceTypesComb = ['phone', 'pc']
  presetsComb.forEach(preset => {
    deviceTypesComb.forEach(deviceType => {
      PAGE_LAST_MODIFIED[`/leaderboard/${preset}/${deviceType}`] = leaderboardDate
    })
  })

  // 核心页面路径 - 根据实际更新频率设置changefreq
  const pages = [
    { path: '', priority: 1.0, changeFreq: 'weekly' as const },     // 主页更新较频繁
    { path: '/gpu-test', priority: 0.9, changeFreq: 'monthly' as const }, // 核心功能稳定
    { path: '/how-to-use', priority: 0.8, changeFreq: 'monthly' as const }, // 教程内容
    { path: '/devices', priority: 0.8, changeFreq: 'daily' as const },    // 设备数据每日更新
    { path: '/privacy', priority: 0.5, changeFreq: 'yearly' as const },   // 法律内容很少变化
    { path: '/leaderboard-gpus', priority: 0.7, changeFreq: 'hourly' as const }, // GPU排行榜实时更新
    { path: '/glossary', priority: 0.6, changeFreq: 'monthly' as const },   // 术语表每月更新
    { path: '/faq', priority: 0.7, changeFreq: 'monthly' as const },       // FAQ 内容
    { path: '/methodology', priority: 0.7, changeFreq: 'monthly' as const }, // 方法学说明
  ]

  // Leaderboard pages - 10 preset × deviceType combinations
  const presets = ['ultralow', 'low', 'balanced', 'high', 'veryhigh']
  const deviceTypes = ['phone', 'pc']

  const leaderboardPages: typeof pages = []
  presets.forEach(preset => {
    deviceTypes.forEach(deviceType => {
      leaderboardPages.push({
        path: `/leaderboard/${preset}/${deviceType}`,
        priority: 0.7,
        changeFreq: 'hourly' as const // Leaderboards update frequently
      })
    })
  })

  // 合并所有页面
  const allPages = [...pages, ...leaderboardPages]

  const gpuPages = Array.from(new Set(deviceEntries.map(item => `/gpu/${toGpuSlug(item.name)}`)))

  // Generate sitemap entries for ALL locales
  // Each localized page is its own canonical URL (not a duplicate)
  const sitemapEntries: MetadataRoute.Sitemap = []

  locales.forEach(locale => {
    allPages.forEach(page => {
      // Each locale gets its own canonical URL
      // With localePrefix: 'always', ALL locales including English have prefixes
      const url = `${baseUrl}/${locale}${page.path}`

      // Build language alternates for ALL locales
      const languageAlternates: Record<string, string> = {
        'x-default': `${baseUrl}/en${page.path}`, // Default to English version with /en/ prefix
      }

      locales.forEach(loc => {
        languageAlternates[loc] = `${baseUrl}/${loc}${page.path}`
      })

      sitemapEntries.push({
        url,
        lastModified: PAGE_LAST_MODIFIED[page.path] || new Date().toISOString(),
        changeFrequency: page.changeFreq,
        priority: page.priority,
        alternates: {
          languages: languageAlternates,
        },
      })
    })

    gpuPages.forEach(path => {
      const url = `${baseUrl}/${locale}${path}`
      const languageAlternates: Record<string, string> = {
        'x-default': `${baseUrl}/en${path}`,
      }

      locales.forEach(loc => {
        languageAlternates[loc] = `${baseUrl}/${loc}${path}`
      })

      sitemapEntries.push({
        url,
        lastModified: '2025-12-05T00:00:00Z',
        changeFrequency: 'weekly',
        priority: 0.6,
        alternates: {
          languages: languageAlternates,
        },
      })
    })
  })

  // LLM文件已从sitemap移除
  // 这些文件只给AI用，不加入搜索引擎sitemap，但会添加noindex, follow头部
  // 文件：/llms.txt, /home.md, /faq.md, /gpu-test.md, /how-to-use.md

  return sitemapEntries
}
