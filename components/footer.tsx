import { Cpu } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border/40 py-12">
      <div className="container">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center space-x-2">
            <Cpu className="h-5 w-5 text-primary" />
            <span className="font-semibold gradient-text">Volume Shader</span>
          </div>

          <div className="flex items-center space-x-6 text-sm text-muted-foreground">
            <span>© 2025 Volume Shader. All rights reserved.</span>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-border/40 text-center text-sm text-muted-foreground">
          <p>GPU Performance Test with 3D Visualization • WebGL Compatible • Browser-based Benchmarking</p>
        </div>
      </div>
    </footer>
  )
}
