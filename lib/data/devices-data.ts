export type DeviceEntry = {
  name: string
  preset: string
  fps: number
  tier: string
  price?: string
  isNew?: boolean
  category: 'desktop' | 'mobile'
}

export const deviceEntries: DeviceEntry[] = [
  // Desktop GPUs
  { name: "NVIDIA RTX 5090", preset: "Insane", fps: 185, tier: "Ultra", price: "$$$", isNew: true, category: 'desktop' },
  { name: "NVIDIA RTX 5080", preset: "Extreme", fps: 165, tier: "Ultra", price: "$$$", isNew: true, category: 'desktop' },
  { name: "NVIDIA RTX 5070 Ti", preset: "Extreme", fps: 142, tier: "Ultra", price: "$$", isNew: true, category: 'desktop' },
  { name: "NVIDIA RTX 5070", preset: "Very High", fps: 125, tier: "High", price: "$$", isNew: true, category: 'desktop' },
  { name: "NVIDIA RTX 4090", preset: "Extreme", fps: 165, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "NVIDIA RTX 4080 Super", preset: "Extreme", fps: 148, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "NVIDIA RTX 4080", preset: "Very High", fps: 142, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "NVIDIA RTX 4070 Ti Super", preset: "Very High", fps: 128, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 4070 Ti", preset: "Very High", fps: 118, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 4070 Super", preset: "High", fps: 105, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 4070", preset: "High", fps: 95, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 4060 Ti", preset: "Balanced", fps: 72, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 3090 Ti", preset: "Extreme", fps: 145, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "NVIDIA RTX 3090", preset: "Very High", fps: 138, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "NVIDIA RTX 3080 Ti", preset: "Very High", fps: 125, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 3080", preset: "High", fps: 112, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 3070", preset: "High", fps: 88, tier: "High", price: "$$", category: 'desktop' },
  { name: "NVIDIA RTX 3060 Ti", preset: "Balanced", fps: 68, tier: "Medium", price: "$", category: 'desktop' },
  { name: "NVIDIA GTX 1660 Ti", preset: "Balanced", fps: 42, tier: "Medium", price: "$", category: 'desktop' },
  { name: "AMD RX 9070 XT", preset: "Very High", fps: 138, tier: "High", price: "$$", isNew: true, category: 'desktop' },
  { name: "AMD RX 9070", preset: "High", fps: 115, tier: "High", price: "$$", isNew: true, category: 'desktop' },
  { name: "AMD RX 7900 XTX", preset: "Extreme", fps: 155, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "AMD RX 7900 XT", preset: "Very High", fps: 125, tier: "High", price: "$$", category: 'desktop' },
  { name: "AMD RX 7900 GRE", preset: "High", fps: 108, tier: "High", price: "$$", category: 'desktop' },
  { name: "AMD RX 7800 XT", preset: "High", fps: 98, tier: "High", price: "$$", category: 'desktop' },
  { name: "AMD RX 7700 XT", preset: "High", fps: 85, tier: "High", price: "$", category: 'desktop' },
  { name: "AMD RX 6800 XT", preset: "High", fps: 105, tier: "High", price: "$$", category: 'desktop' },
  { name: "AMD RX 6700 XT", preset: "Balanced", fps: 76, tier: "Medium", price: "$", category: 'desktop' },
  { name: "Intel Arc B580", preset: "Balanced", fps: 72, tier: "Medium", price: "$", isNew: true, category: 'desktop' },
  { name: "Intel Arc A770", preset: "Balanced", fps: 64, tier: "Medium", price: "$", category: 'desktop' },
  { name: "Intel Arc A750", preset: "Low", fps: 52, tier: "Medium", price: "$", category: 'desktop' },
  { name: "Apple M3 Ultra", preset: "Extreme", fps: 125, tier: "Ultra", price: "$$$", category: 'desktop' },
  { name: "Apple M3 Max", preset: "Very High", fps: 95, tier: "High", price: "$$$", category: 'desktop' },
  { name: "Apple M3 Pro", preset: "High", fps: 68, tier: "High", price: "$$", category: 'desktop' },
  { name: "Apple M2 Ultra", preset: "Very High", fps: 105, tier: "High", price: "$$$", category: 'desktop' },

  // Mobile GPUs
  { name: "Snapdragon 8 Elite (Adreno 830)", preset: "Balanced", fps: 58, tier: "High", isNew: true, category: 'mobile' },
  { name: "Snapdragon 8 Gen 3 (Adreno 750)", preset: "Low", fps: 45, tier: "High", category: 'mobile' },
  { name: "Snapdragon 8 Gen 2 (Adreno 740)", preset: "Low", fps: 38, tier: "Medium", category: 'mobile' },
  { name: "MediaTek Dimensity 9400", preset: "Balanced", fps: 52, tier: "High", isNew: true, category: 'mobile' },
  { name: "MediaTek Dimensity 9300", preset: "Low", fps: 42, tier: "High", category: 'mobile' },
  { name: "MediaTek Dimensity 9200", preset: "Low", fps: 36, tier: "Medium", category: 'mobile' },
  { name: "Apple A18 Pro", preset: "High", fps: 65, tier: "High", isNew: true, category: 'mobile' },
  { name: "Apple A18", preset: "Balanced", fps: 55, tier: "High", isNew: true, category: 'mobile' },
  { name: "Apple A17 Pro", preset: "Balanced", fps: 52, tier: "High", category: 'mobile' },
  { name: "Apple A16 Bionic", preset: "Low", fps: 44, tier: "High", category: 'mobile' },
  { name: "Apple M4 (iPad Pro)", preset: "High", fps: 72, tier: "High", isNew: true, category: 'mobile' },
  { name: "Apple M2 (iPad Pro)", preset: "Balanced", fps: 58, tier: "High", category: 'mobile' },
  { name: "Exynos 2500", preset: "Balanced", fps: 48, tier: "High", isNew: true, category: 'mobile' },
  { name: "Exynos 2400", preset: "Low", fps: 35, tier: "Medium", category: 'mobile' },
  { name: "Snapdragon 8+ Gen 1", preset: "Ultra Low", fps: 32, tier: "Medium", category: 'mobile' },
  { name: "Mali-G715 (Dimensity 8300)", preset: "Ultra Low", fps: 28, tier: "Medium", category: 'mobile' },
  { name: "Mali-G710 (Dimensity 8000)", preset: "Ultra Low", fps: 24, tier: "Low", category: 'mobile' }
]
