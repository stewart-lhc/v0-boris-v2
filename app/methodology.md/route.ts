import { NextResponse } from 'next/server'

const content = `# Volume Shader BM Methodology

## Test Scene & Rendering Pipeline

Volume Shader BM renders a Mandelbulb fractal using WebGL fragment shaders and ray marching.
Each pixel traces a ray through 3D space, evaluates the distance estimator, and shades the
final hit point. The camera orbits continuously to keep the workload consistent across devices
and runs.

The benchmark focuses on GPU shader throughput, math instruction efficiency, and fill-rate
limits. CPU work is minimal and primarily coordinates frame submission.

## Presets & Resolution Scaling

Presets (Ultra Low → Very High) adjust kernel iterations, step size, and resolution scale to
target different GPU tiers. Mobile and desktop devices use preset values calibrated for their
expected performance ranges to keep comparisons fair.

Resolution scale multiplies the base render size (1024×1024). Higher values increase detail
but raise GPU load non-linearly. Kernel iterations and step size balance fractal precision
against frame rate.

## Sampling Duration & Statistics

A single run captures frame time samples over a short window to calculate FPS, min/max FPS,
and stability. Leaderboard entries aggregate multiple submissions per GPU, reporting median
(p50) FPS by default and tracking sample count (N).

Extreme outliers are filtered by removing invalid or unstable submissions and excluding
duplicates from the same session.

## WebGL2 vs WebGPU

The benchmark defaults to WebGL2 for broad compatibility. When WebGPU is available, it can be
used to capture newer GPU capabilities, but workloads are kept comparable. Results are labeled
by API so you can compare like-for-like.

## Factors That Impact Scores

- Browser and driver versions (shader compiler differences)
- Thermal throttling and power mode (especially on laptops and phones)
- Background workloads (other tabs, apps, or system tasks)
- Resolution scale and preset adjustments

## Data Quality Controls

Submissions are grouped by device type and preset. Duplicate sessions and invalid samples are
excluded. Each leaderboard entry surfaces sample count, last update time, and the statistic
used for ranking.

## Dataset Downloads

- Leaderboard Samples (Balanced • Desktop): https://www.volumeshader.dev/data/leaderboard_balanced_pc.csv
- Leaderboard Samples (Balanced • Desktop, JSON): https://www.volumeshader.dev/data/leaderboard_balanced_pc.json
- Curated Device List (CSV): https://www.volumeshader.dev/data/devices.csv
- Curated Device List (JSON): https://www.volumeshader.dev/data/devices.json

---
View FAQ: https://www.volumeshader.dev/en/faq.md
Leaderboard: https://www.volumeshader.dev/en/leaderboard/balanced/pc
`

export async function GET() {
  return new NextResponse(content, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
