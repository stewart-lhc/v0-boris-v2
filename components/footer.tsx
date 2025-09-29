import { Cpu } from "lucide-react"
import Link from "next/link"
import { OptimizedLogo } from "@/components/optimized-logo"

export function Footer() {
  return (
    <footer className="border-t border-border/40 py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between gap-8 mb-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center space-x-2">
              <OptimizedLogo size="small" className="h-6 w-6" />
              <span className="font-semibold gradient-text">Volume Shader BM</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Free browser-based GPU benchmark tool with WebGL 3D volume rendering
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold mb-3 text-sm">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/gpu-test" className="hover:text-foreground transition-colors" title="Volume Shader Test">
                    GPU Test
                  </Link>
                </li>
                <li>
                  <Link href="/how-to-use" className="hover:text-foreground transition-colors" title="How to Use Volume Shader">
                    How to Use
                  </Link>
                </li>
                <li>
                  <Link href="/devices" className="hover:text-foreground transition-colors" title="Device Performance Results">
                    Device Results
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm">Resources</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="/#features" className="hover:text-foreground transition-colors" title="Volume Shader Features">
                    Features
                  </a>
                </li>
                <li>
                  <a href="/#how-it-works" className="hover:text-foreground transition-colors" title="How Volume Shader Works">
                    How it Works
                  </a>
                </li>
                <li>
                  <a href="/#faq" className="hover:text-foreground transition-colors" title="Frequently Asked Questions">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-sm">Quick Links</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/" className="hover:text-foreground transition-colors" title="Volume Shader Homepage">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-foreground transition-colors" title="Privacy Policy">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <a href="https://github.com/stewart-lhc/v0-volume-shader-clone" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors" title="Volume Shader GitHub Repository">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-border/40 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-muted-foreground">
            © 2025 Volume Shader BM. All rights reserved.
          </div>
          <div className="text-sm text-muted-foreground text-center md:text-right">
            GPU Performance Test • WebGL Compatible • Browser-based Benchmarking
          </div>
        </div>
      </div>
    </footer>
  )
}
