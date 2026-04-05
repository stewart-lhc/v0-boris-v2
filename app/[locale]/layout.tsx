import type React from "react"
import type { Metadata } from "next"
import Script from 'next/script'
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { Toaster } from "@/components/Toaster"
import { WebVitals } from "@/components/web-vitals"
import { ServiceWorkerRegister } from "@/components/service-worker-register"
import { Header } from "@/components/header"
import { AnnouncementBanner } from "@/components/announcement-banner"
import { HeaderAdBanner, SocialBar } from "@/components/ads"
import { AdScripts, getAdProvider } from "@/components/ads"
import { locales, rtlLocales, type Locale } from '@/i18n';
import { notFound } from 'next/navigation';
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { headers, cookies } from 'next/headers';
import "@/app/globals.css"

type Props = {
  children: React.ReactNode;
  params: { locale: string };
};

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: string }
}): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });

  // Get the current path from headers to construct proper canonical URL
  const headersList = headers();
  const fullPath = headersList.get('x-invoke-path') || '/';

  // Construct canonical URL - each locale page should be its own canonical
  // With localePrefix: 'always', all locales including English have prefixes
  const baseUrl = 'https://www.volumeshader.dev';
  const canonicalUrl = `${baseUrl}/${locale}${fullPath}`;

  return {
    metadataBase: new URL('https://www.volumeshader.dev'),

    title: {
      default: t('title'),
      template: `%s | Volume Shader`
    },

    description: t('description'),

    // Canonical URL points to the localized version with full path
    // This fixes Google Search Console "non-canonical page" warnings
    alternates: {
      canonical: canonicalUrl,
    },

    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: '/apple-touch-icon.png',
    },

    keywords: [
      "volume shader",
      "volume shader bm",
      "volume shader test",
      "webgl benchmark",
      "3d rendering"
    ],

    authors: [{ name: "Volume Shader Team" }],
    creator: "Volume Shader",
    publisher: "Volume Shader",

    openGraph: {
      type: "website",
      locale: locale.replace('-', '_'),
      url: canonicalUrl, // Use the same canonical URL for OpenGraph
      siteName: "Volume Shader BM",
      title: t('title'),
      description: t('description'),
      images: [
        {
          url: "/android-chrome-512x512.png",
          width: 512,
          height: 512,
          alt: "Volume Shader GPU Benchmark Test",
          type: "image/png",
        }
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: t('title'),
      description: t('description'),
      images: ["/android-chrome-512x512.png"],
      creator: "@volumeshader",
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },

    generator: "Next.js",
  };
}

export default async function LocaleLayout({
  children,
  params: { locale }
}: Props) {
  // 验证locale是否有效
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  // Check if locale is RTL (Right-to-Left)
  const isRtl = rtlLocales.includes(locale as Locale);

  // 获取消息和翻译
  const messages = await getMessages({ locale });
  const t = await getTranslations({ locale, namespace: 'meta' });
  const bannerDismissed = cookies().get('leaderboard-announcement-dismissed')?.value === 'true';

  // 生成Schema markup数据
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Volume Shader BM",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Web Browser (Chrome, Firefox, Safari, Edge)",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "description": t('description'),
    "url": `https://www.volumeshader.dev/${locale}`,
    "screenshot": "https://www.volumeshader.dev/og-image.png",
    "featureList": [
      "Real-time 3D Volume Rendering",
      "GPU Performance Metrics (FPS, Frame Time)",
      "Ray Marching Mandelbulb Fractal",
      "WebGL Hardware Detection",
      "CSV Export for Benchmark Results",
      "Social Media Sharing",
      "Interactive Camera Controls",
      "Preset Performance Profiles",
      `Internationalization (${locales.length} languages)`
    ],
    "browserRequirements": "Requires WebGL-enabled browser",
    "softwareVersion": "1.0",
    "inLanguage": locale,
    "availableLanguage": locales,
    "author": {
      "@type": "Organization",
      "name": "Volume Shader Team"
    }
  }

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Volume Shader",
    "url": "https://www.volumeshader.dev",
    "logo": {
      "@type": "ImageObject",
      "url": "https://www.volumeshader.dev/logo-192.avif",
      "width": 192,
      "height": 192
    },
    "image": "https://www.volumeshader.dev/og-image.png",
    "description": t('description'),
    "sameAs": [
      "https://github.com/yourusername/volume-shader"
    ]
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Volume Shader BM",
    "url": "https://www.volumeshader.dev",
    "description": t('description'),
    "inLanguage": locales,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://www.volumeshader.dev/?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Volume Shader",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.volumeshader.dev/logo-192.avif",
        "width": 192,
        "height": 192
      }
    }
  }

  return (
    <html lang={locale} dir={isRtl ? 'rtl' : 'ltr'} className="dark" suppressHydrationWarning>
      <head>
        {/* Critical resource preloading for LCP optimization */}
        <link
          rel="preload"
          href="/logo-192.avif"
          as="image"
          type="image/avif"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />

        {/* DNS prefetch for third-party domains - mobile network optimization */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        {/* Ad provider DNS prefetch - dynamic based on NEXT_PUBLIC_AD_PROVIDER */}
        {getAdProvider() === 'adsense' && (
          <>
            <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
            <link rel="preconnect" href="https://pagead2.googlesyndication.com" />
          </>
        )}
        {getAdProvider() === 'adsterra' && (
          <>
            <link rel="dns-prefetch" href="https://unwindjokerago.com" />
            <link rel="preconnect" href="https://unwindjokerago.com" />
          </>
        )}
        <link rel="preconnect" href="https://www.googletagmanager.com" />

        {/* Cookiebot - lazy loaded to avoid blocking FCP/LCP */}
        <Script
          id="Cookiebot"
          src="https://consent.cookiebot.com/uc.js"
          data-cbid="65f7dfd0-abb7-4be2-9363-a9ae86e24ef6"
          strategy="lazyOnload"
        />

        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`} style={{ fontDisplay: 'swap' } as React.CSSProperties}>
        <NextIntlClientProvider messages={messages} locale={locale}>
          {/* Schema markup移至body内，避免hydration不匹配 */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schemaData)
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationSchema)
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(websiteSchema)
            }}
          />
          {/* Global Header and Announcement Banner */}
          <Suspense fallback={null}>
            <Header />
            <AnnouncementBanner defaultVisible={!bannerDismissed} />
            {/* 响应式广告位: 桌面728x90 / 移动320x50 */}
            <HeaderAdBanner />
          </Suspense>

          <Suspense fallback={null}>
            {children}
          </Suspense>
          <WebVitals />
          <Toaster />
          <Analytics />
          <ServiceWorkerRegister />
        </NextIntlClientProvider>

        {/* Load third-party scripts after user interaction - improves FCP/LCP */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-PJ20HF4HQS"
          strategy="lazyOnload"
        />
        <Script
          id="gtag-init"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-PJ20HF4HQS', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />
        {/* 广告SDK - 根据 NEXT_PUBLIC_AD_PROVIDER 动态加载 */}
        <AdScripts />
        {/* Social Bar 固定底部横条广告 */}
        <SocialBar />
      </body>
    </html>
  )
}
