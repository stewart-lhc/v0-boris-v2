import type React from "react"
import type { Metadata } from "next"
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { Toaster } from "@/components/Toaster"
import { locales, type Locale } from '@/i18n';
import { notFound } from 'next/navigation';
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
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

  // 构建语言相关的alternates
  const languages: Record<string, string> = {};
  locales.forEach(loc => {
    languages[loc] = `https://www.volumeshader.dev/${loc === 'en' ? '' : loc}`;
  });

  return {
    metadataBase: new URL('https://www.volumeshader.dev'),

    title: {
      default: t('title'),
      template: `%s | ${t('title')}`
    },

    description: t('description'),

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
      url: locale === 'en' ? "/" : `/${locale}`,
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

    alternates: {
      // 不在根layout设置canonical，让子页面自己定义
      // 或者通过middleware/动态路由处理
      languages,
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

  // 获取消息和翻译
  const messages = await getMessages({ locale });
  const t = await getTranslations({ locale, namespace: 'meta' });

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
    "url": locale === 'en' ? "https://www.volumeshader.dev" : `https://www.volumeshader.dev/${locale}`,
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
    "logo": "https://www.volumeshader.dev/og-image.png",
    "sameAs": [
      "https://github.com/yourusername/volume-shader"
    ]
  }

  return (
    <html lang={locale} className="dark" suppressHydrationWarning>
      <head>
        {/* Global scripts that don't depend on locale */}
        {/* Ezoic Privacy Scripts - Must load first for compliance */}
        <script src="https://cmp.gatekeeperconsent.com/min.js" data-cfasync="false"></script>
        <script src="https://the.gatekeeperconsent.com/cmp.min.js" data-cfasync="false"></script>

        {/* Ezoic Header Script - Initialize ad system */}
        <script async src="//www.ezojs.com/ezoic/sa.min.js"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.ezstandalone = window.ezstandalone || {};
              ezstandalone.cmd = ezstandalone.cmd || [];
            `,
          }}
        />

        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* Defer Google Analytics to avoid render blocking */}
        <script
          defer
          src="https://www.googletagmanager.com/gtag/js?id=G-PJ20HF4HQS"
        />
        <script
          defer
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-PJ20HF4HQS');
            `,
          }}
        />
        {/* Defer Google AdSense to avoid render blocking */}
        <script
          defer
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2180978564190653"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} antialiased`}>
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
          <Suspense fallback={null}>
            {children}
          </Suspense>
          <Toaster />
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
