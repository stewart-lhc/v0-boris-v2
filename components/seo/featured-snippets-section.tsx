import { Card } from "@/components/ui/card"

export function FeaturedSnippetsSection() {
  return (
    <section className="py-20 md:py-32 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-4xl space-y-12">
          
          {/* Snippet 1: What is Volume Shader BM */}
          <article itemScope itemType="https://schema.org/Question">
            <h2 itemProp="name" className="text-3xl font-bold mb-4">
              What is Volume Shader BM?
            </h2>
            <div itemScope itemType="https://schema.org/Answer" itemProp="acceptedAnswer">
              <p itemProp="text" className="text-lg leading-relaxed mb-4">
                Volume Shader BM (Benchmark) is a web-based GPU performance testing tool that uses 3D volume rendering to stress test graphics cards. It renders a Mandelbulb fractal in real-time using WebGL, providing FPS metrics, frame times, and GPU utilization data while visually demonstrating your graphics card's computational power.
              </p>
            </div>
            <ul className="space-y-2 text-muted-foreground">
              <li>• Real-time 3D ray marching visualization</li>
              <li>• WebGL-based GPU stress testing</li>
              <li>• Performance metrics: FPS, frame time, min/max ranges</li>
              <li>• No installation required - runs in browser</li>
              <li>• Safe for hardware (no overclocking)</li>
            </ul>
          </article>

          {/* Snippet 2: Does it run on CPU or GPU */}
          <article itemScope itemType="https://schema.org/Question">
            <h2 itemProp="name" className="text-3xl font-bold mb-4">
              Does Volume Shader Run on CPU or GPU?
            </h2>
            <div itemScope itemType="https://schema.org/Answer" itemProp="acceptedAnswer">
              <p itemProp="text" className="text-lg leading-relaxed mb-6">
                Volume Shader runs exclusively on the GPU (Graphics Processing Unit). It uses WebGL fragment shaders to execute complex ray marching and fractal calculations directly on your graphics card. The CPU only handles minimal tasks like user input and performance metric calculations, while all rendering happens GPU-side.
              </p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-semibold">Component</th>
                    <th className="text-left p-3 font-semibold">Processing Unit</th>
                    <th className="text-left p-3 font-semibold">Workload</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr className="border-b">
                    <td className="p-3">Ray marching</td>
                    <td className="p-3 font-semibold text-primary">GPU</td>
                    <td className="p-3">100%</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">Fractal calculations</td>
                    <td className="p-3 font-semibold text-primary">GPU</td>
                    <td className="p-3">100%</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">Shader execution</td>
                    <td className="p-3 font-semibold text-primary">GPU</td>
                    <td className="p-3">100%</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">User input</td>
                    <td className="p-3">CPU</td>
                    <td className="p-3">Minimal</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3">FPS metrics</td>
                    <td className="p-3">CPU</td>
                    <td className="p-3">Minimal</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </article>

          {/* Snippet 3: How to Make Fast */}
          <article itemScope itemType="https://schema.org/HowTo">
            <h2 itemProp="name" className="text-3xl font-bold mb-4">
              How to Make Volume Shader BM Fast
            </h2>
            <p className="text-lg mb-6">
              To optimize Volume Shader BM performance and achieve 60+ FPS:
            </p>
            
            <ol className="space-y-4">
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</span>
                <div>
                  <strong itemProp="name">Select Ultra Low preset</strong>
                  <p itemProp="text" className="text-muted-foreground">Start with lowest settings on modest GPUs (2 iterations, 0.008 step size)</p>
                </div>
              </li>
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</span>
                <div>
                  <strong itemProp="name">Reduce kernel iterations</strong>
                  <p itemProp="text" className="text-muted-foreground">Lower from 10 to 2-4 for faster rendering</p>
                </div>
              </li>
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</span>
                <div>
                  <strong itemProp="name">Increase step size</strong>
                  <p itemProp="text" className="text-muted-foreground">Set to 0.008-0.01 for coarser but faster sampling</p>
                </div>
              </li>
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">4</span>
                <div>
                  <strong itemProp="name">Lower resolution scale</strong>
                  <p itemProp="text" className="text-muted-foreground">Use 0.25-0.5x instead of full resolution</p>
                </div>
              </li>
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">5</span>
                <div>
                  <strong itemProp="name">Close background apps</strong>
                  <p itemProp="text" className="text-muted-foreground">Free up GPU resources for better performance</p>
                </div>
              </li>
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">6</span>
                <div>
                  <strong itemProp="name">Update GPU drivers</strong>
                  <p itemProp="text" className="text-muted-foreground">Ensure latest graphics drivers are installed</p>
                </div>
              </li>
              <li className="flex gap-3" itemProp="step" itemScope itemType="https://schema.org/HowToStep">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">7</span>
                <div>
                  <strong itemProp="name">Use Chrome/Edge browser</strong>
                  <p itemProp="text" className="text-muted-foreground">Better WebGL optimization than other browsers</p>
                </div>
              </li>
            </ol>
          </article>

          {/* Snippet 4: Meaning */}
          <article itemScope itemType="https://schema.org/Question">
            <h2 itemProp="name" className="text-3xl font-bold mb-4">
              Volume Shader BM Meaning
            </h2>
            <div itemScope itemType="https://schema.org/Answer" itemProp="acceptedAnswer">
              <p itemProp="text" className="text-lg leading-relaxed mb-6">
                Volume Shader BM stands for "Volume Shader Benchmark" - a GPU performance test that measures graphics processing power through 3D volumetric rendering. "BM" specifically refers to the benchmarking capabilities that evaluate your GPU's ability to handle complex shader computations and ray marching algorithms.
              </p>
            </div>
            
            <Card className="p-6 bg-muted">
              <h3 className="font-semibold mb-4">Breaking Down "Volume Shader BM":</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="font-semibold text-primary">Volume</dt>
                  <dd className="text-muted-foreground ml-4">3D volumetric space rendering technique</dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">Shader</dt>
                  <dd className="text-muted-foreground ml-4">GPU programs that calculate pixel colors and effects</dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">BM (Benchmark)</dt>
                  <dd className="text-muted-foreground ml-4">Performance testing and measurement tool</dd>
                </div>
              </dl>
            </Card>
          </article>

        </div>
      </div>
    </section>
  )
}