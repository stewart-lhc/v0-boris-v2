"use client"
import { Play, BookOpen, Smartphone } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function CTASection() {
  return (
    <section className="py-20 md:py-32 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">Test Your GPU Performance</h2>
          <p className="text-lg text-muted-foreground text-balance mb-8">
            Try Volume Shader BM to benchmark your graphics card with WebGL volume rendering.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/gpu-test"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 text-lg py-6 glow-effect"
            >
              <Play className="mr-2 h-5 w-5" />
              Start GPU Test
            </Link>
            
            <Link href="/how-to-use">
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <BookOpen className="mr-2 h-5 w-5" />
                How to Use
              </Button>
            </Link>

            <Link href="/devices">
              <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                <Smartphone className="mr-2 h-5 w-5" />
                Device Results
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
