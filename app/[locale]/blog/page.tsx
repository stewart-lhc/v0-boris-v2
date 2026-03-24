import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { locales, type Locale } from '@/i18n'
import { buildCanonicalUrl, buildHreflangMap } from '@/lib/seo/hreflang'
import { Footer } from '@/components/footer'
import { getAllBlogPosts, getFeaturedPosts } from '@/lib/mdx'
import { Calendar, User, Clock, ArrowRight } from 'lucide-react'

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: string }
}): Promise<Metadata> {
  if (!locales.includes(locale as Locale)) {
    return {}
  }

  const canonical = buildCanonicalUrl(locale as Locale, '/blog')
  const languages = buildHreflangMap('/blog')

  return {
    title: 'GPU Blog - Performance Insights & Benchmarks',
    description: 'Expert articles on GPU benchmarking, WebGL performance, and graphics card analysis. Stay updated with the latest GPU insights.',
    alternates: {
      canonical,
      languages
    }
  }
}

export default async function BlogPage({
  params: { locale }
}: {
  params: { locale: string }
}) {
  const t = await getTranslations({ locale, namespace: 'blog' })
  const allPosts = getAllBlogPosts()
  const featuredPosts = getFeaturedPosts(2)

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            GPU Performance Blog
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Expert insights on GPU benchmarking, WebGL performance, and graphics technology.
            Written by researchers and industry professionals.
          </p>
        </div>

        {/* Featured Posts */}
        {featuredPosts.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="text-primary">Featured</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {featuredPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/${locale}/blog/${post.slug}`}
                  className="group block rounded-xl border border-border/60 bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {post.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {post.readingTime}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-muted-foreground mb-4 line-clamp-2">
                    {post.description}
                  </p>
                  <div className="flex items-center gap-2 text-primary text-sm font-medium">
                    Read Article <ArrowRight className="w-4 h-4" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* All Posts */}
        <section>
          <h2 className="text-2xl font-bold mb-6">All Articles</h2>
          {allPosts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No articles published yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {allPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/${locale}/blog/${post.slug}`}
                  className="group flex items-center justify-between rounded-lg border border-border/40 bg-card/50 p-4 hover:bg-card transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {post.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {post.readingTime}
                      </span>
                    </div>
                    <h3 className="text-lg font-medium group-hover:text-primary transition-colors truncate">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground truncate mt-1">
                      {post.description}
                    </p>
                    <div className="flex gap-2 mt-2">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 ml-4" />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Submit Article CTA */}
        <section className="mt-12 p-6 rounded-xl border border-border/60 bg-card/50 text-center">
          <h3 className="text-lg font-semibold mb-2">Want to Contribute?</h3>
          <p className="text-muted-foreground text-sm mb-4">
            Submit your GPU insights via GitHub PR. Our team will review and publish.
          </p>
          <a
            href="https://github.com/stewart-lhc/v0-volume-shader-clone/tree/main/content/blog"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            Learn How to Submit → 
          </a>
        </section>
      </main>
      <Footer />
    </div>
  )
}
