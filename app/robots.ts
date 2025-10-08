import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://www.volumeshader.dev'

  return {
    rules: [
      // Traditional Search - Allow all
      {
        userAgent: 'Googlebot',
        allow: '/',
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
      },
      // Google AI - Allow retrieval, block training
      {
        userAgent: 'Google-Extended',
        disallow: '/',
      },
      {
        userAgent: 'GoogleOther',
        allow: '/',
      },
      // Google AdSense - Critical for approval
      {
        userAgent: 'Mediapartners-Google',
        allow: '/',
      },
      {
        userAgent: 'Google-Display-Ads-Bot',
        allow: '/',
      },
      // OpenAI - Block training
      {
        userAgent: 'GPTBot',
        disallow: '/',
      },
      // Anthropic (Claude) - Allow retrieval, block training
      {
        userAgent: 'ClaudeBot',
        disallow: '/',
      },
      {
        userAgent: 'Claude-Search',
        allow: '/',
      },
      {
        userAgent: 'Claude-User',
        allow: '/',
      },
      // Perplexity - Allow user-triggered retrieval, block crawlers
      {
        userAgent: 'PerplexityBot',
        disallow: '/',
      },
      {
        userAgent: 'Perplexity-User',
        allow: '/',
      },
      // Other AI crawlers
      {
        userAgent: 'ChatGPT-User',
        allow: '/',
      },
      {
        userAgent: 'CCBot',
        disallow: '/',
      },
      {
        userAgent: 'anthropic-ai',
        disallow: '/',
      },
      // Default - Allow all (removed /_next/ block)
      {
        userAgent: '*',
        allow: '/',
        disallow: '/api/',
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
