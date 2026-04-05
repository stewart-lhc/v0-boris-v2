import { Calendar, Clock, Tag, ArrowLeft } from "lucide-react"
import { Link } from "@/navigation"
import { notFound } from "next/navigation"

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  tags: string[];
}

interface BlogPostHeaderProps {
  post: BlogPost;
}

export function BlogPostHeader({ post }: BlogPostHeaderProps) {
  if (!post) {
    notFound();
  }

  return (
    <header className="mb-8 pb-8 border-b border-border">
      <div className="max-w-4xl mx-auto">
        {/* Back to blog */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        {/* Title */}
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl mb-4">
          {post.title}
        </h1>

        {/* Excerpt */}
        <p className="text-xl text-muted-foreground mb-6 leading-relaxed">
          {post.excerpt}
        </p>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </time>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {post.readTime} read
          </div>

          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4" />
            <div className="flex gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}