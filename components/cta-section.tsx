"use client"
import { Play } from "lucide-react"

export function CTASection() {
  return (
    <section className="py-20 md:py-32 bg-muted/20">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">Test Your GPU Performance</h2>
          <p className="text-lg text-muted-foreground text-balance mb-8">
            Try Volume Shader to see how your graphics card performs with 3D rendering.
          </p>

          <button
            onClick={() => window.open("/gpu-test", "_blank", "width=1200,height=800")}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 text-lg py-6 glow-effect"
          >
            <Play className="mr-2 h-5 w-5" />
            Start GPU Test Now
          </button>
        </div>
      </div>
    </section>
  )
}
