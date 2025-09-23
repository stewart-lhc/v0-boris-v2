import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Play, BarChart, Eye } from "lucide-react"

const steps = [
  {
    icon: Play,
    step: "1",
    title: "Start the Test",
    description: 'Click the "Start GPU Test" button to begin the 3D volume rendering benchmark.',
  },
  {
    icon: Eye,
    step: "2",
    title: "Watch the Visualization",
    description: "Experience real-time 3D volume shader effects while your GPU is being tested.",
  },
  {
    icon: BarChart,
    step: "3",
    title: "View Results",
    description: "Get performance metrics including FPS, frame times, and GPU utilization data.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 md:py-32 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">How to Test Your GPU</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Get started with GPU performance testing in three simple steps.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <Card key={index} className="border-border/50 bg-card/50 backdrop-blur text-center">
              <CardHeader>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                  <step.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="text-sm font-medium text-primary mb-2">Step {step.step}</div>
                <CardTitle className="text-xl">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">{step.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
