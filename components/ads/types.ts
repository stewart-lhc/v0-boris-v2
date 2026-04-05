// 广告提供商类型
export type AdProvider = 'adsense' | 'adsterra' | 'none'

// 广告位置类型
export type AdSlot =
  | 'header-desktop'
  | 'header-mobile'
  | 'faq-sidebar'
  | 'content-mid'
  | 'content-mid-alt'
  | 'leaderboard-top'
  | 'leaderboard-mid'
  | 'gpu-test-result'
  | 'footer-banner'

// 广告尺寸配置
export interface AdSize {
  width: number
  height: number
}

// 广告配置
export interface AdConfig {
  provider: AdProvider
  slots: Record<AdSlot, AdSlotConfig>
}

// 单个广告位配置
export interface AdSlotConfig {
  adsense?: {
    slot: string
    format?: string
  }
  adsterra?: {
    key: string
  }
  size: AdSize
}

// Adsterra 配置
export const ADSTERRA_CONFIG = {
  'header-desktop': {
    key: '2a87eed32f33b1deb537c738e3b0fbf4',
    size: { width: 468, height: 60 }
  },
  'header-mobile': {
    key: '2de58ba8105db20cff888499a723bd95',
    size: { width: 320, height: 50 }
  },
  'faq-sidebar': {
    key: '3f45b2c01b21f9a9420b214b3110a6ec',
    size: { width: 160, height: 300 }
  },
  'content-mid': {
    key: '810b84ab27dab2198ff88dccc6e17037',
    size: { width: 300, height: 250 }
  },
  'content-mid-alt': {
    key: '3f45b2c01b21f9a9420b214b3110a6ec',
    size: { width: 160, height: 300 }
  },
  'leaderboard-top': {
    key: '810b84ab27dab2198ff88dccc6e17037',
    size: { width: 300, height: 250 }
  },
  'leaderboard-mid': {
    key: '3f45b2c01b21f9a9420b214b3110a6ec',
    size: { width: 160, height: 300 }
  },
  'gpu-test-result': {
    key: '810b84ab27dab2198ff88dccc6e17037',
    size: { width: 300, height: 250 }
  },
  'footer-banner': {
    key: '8f84e5c85751e393b127df11732d95bb',
    size: { width: 160, height: 600 }
  }
} as const

// Adsterra Social Bar 配置 (暂不启用，需要单独创建 Social Bar 类型的 zone)
// 如需启用，请在 Adsterra 后台创建 Social Bar zone 并填入 key
export const ADSTERRA_SOCIAL_BAR_KEY = '' // 空值表示禁用

// AdSense 配置 (保留原有配置，方便切换回来)
export const ADSENSE_CONFIG = {
  clientId: 'ca-pub-2180978564190653',
  slots: {
    'header-desktop': { slot: 'header-desktop-slot', format: 'horizontal' },
    'header-mobile': { slot: 'header-mobile-slot', format: 'horizontal' },
    'faq-sidebar': { slot: 'faq-sidebar-slot', format: 'rectangle' },
    'content-mid': { slot: 'content-mid-slot', format: 'rectangle' },
    'content-mid-alt': { slot: 'content-mid-alt-slot', format: 'rectangle' },
    'leaderboard-top': { slot: 'leaderboard-top-slot', format: 'horizontal' },
    'leaderboard-mid': { slot: 'leaderboard-mid-slot', format: 'rectangle' },
    'gpu-test-result': { slot: 'gpu-test-result-slot', format: 'rectangle' },
    'footer-banner': { slot: 'footer-banner-slot', format: 'horizontal' }
  }
} as const

// 获取当前广告提供商
export function getAdProvider(): AdProvider {
  const provider = process.env.NEXT_PUBLIC_AD_PROVIDER as AdProvider
  if (provider === 'adsense' || provider === 'adsterra' || provider === 'none') {
    return provider
  }
  // 默认使用 adsterra（因为 adsense 被停了）
  return 'adsterra'
}
