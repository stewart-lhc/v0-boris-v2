export const toGpuSlug = (gpuName: string) =>
  gpuName
    .toLowerCase()
    .replace(/\(tm\)|\(r\)/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const fromGpuSlug = (slug: string, candidates: string[]) => {
  const normalized = slug.toLowerCase()
  return candidates.find(name => toGpuSlug(name) === normalized) ?? null
}
