import { MetadataRoute } from 'next'
import { locales } from '@/i18n'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.volumeshader.dev'

  // 核心页面路径
  const pages = [
    { path: '', priority: 1.0 },
    { path: '/gpu-test', priority: 0.9 },
    { path: '/how-to-use', priority: 0.8 },
    { path: '/devices', priority: 0.8 },
    { path: '/privacy', priority: 0.5 },
  ]

  // 为每种语言生成页面
  const localizedPages: MetadataRoute.Sitemap = []

  locales.forEach(locale => {
    pages.forEach(page => {
      const url = locale === 'en'
        ? `${baseUrl}${page.path}`
        : `${baseUrl}/${locale}${page.path}`

      localizedPages.push({
        url,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: page.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map(loc => [
              loc,
              loc === 'en'
                ? `${baseUrl}${page.path}`
                : `${baseUrl}/${loc}${page.path}`
            ])
          ),
        },
      })
    })
  })

  // 添加其他重要页面
  const otherPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/llms.txt`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/home.md`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/faq.md`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/gpu-test.md`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/how-to-use.md`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ]

  return [...localizedPages, ...otherPages]
}