/**
 * Preset ↔ GPU Tier 映射配置
 *
 * 定义每个测试预设允许的GPU级别，用于排行榜公平竞争过滤。
 * - 低难度预设（ultralow/low）：仅允许入门级和中端GPU
 * - 中难度预设（balanced）：对所有GPU开放（通用基准）
 * - 高难度预设（high/veryhigh）：仅允许中高端GPU
 * - 极限预设（extreme/insane）：仅允许旗舰级GPU
 */

export type GpuTier = 'Entry' | 'Mid-Range' | 'High-End' | 'Enthusiast' | 'Unknown';

export type PresetName =
  | 'ultralow'
  | 'low'
  | 'balanced'
  | 'high'
  | 'veryhigh'
  | 'extreme'
  | 'insane';

/**
 * 每个预设允许的GPU级别列表
 * - 不在列表中的GPU提交仍会被接受，但会标记为 isRelevantForPreset: false
 * - Unknown tier 默认允许所有预设（保守策略）
 */
export const PRESET_TIER_RULES: Record<PresetName, GpuTier[]> = {
  // 低难度：集成显卡、旧GPU
  ultralow: ['Entry', 'Mid-Range', 'Unknown'],
  low: ['Entry', 'Mid-Range', 'Unknown'],

  // 通用基准：对所有GPU开放
  balanced: ['Entry', 'Mid-Range', 'High-End', 'Enthusiast', 'Unknown'],

  // 中高难度：排除入门级
  high: ['Mid-Range', 'High-End', 'Enthusiast', 'Unknown'],
  veryhigh: ['High-End', 'Enthusiast', 'Unknown'],

  // 极限难度：仅旗舰级
  extreme: ['Enthusiast', 'Unknown'],
  insane: ['Enthusiast', 'Unknown'],
};

/**
 * 检查GPU Tier是否与Preset匹配
 * @param presetName - 预设名称（小写）
 * @param gpuTier - GPU级别
 * @returns 是否匹配（公平竞争）
 */
export function isPresetRelevantForTier(
  presetName: string | null | undefined,
  gpuTier: GpuTier
): boolean {
  if (!presetName) return true; // 无预设时默认relevant

  const normalizedPreset = presetName.toLowerCase().replace(/[\s-]/g, '') as PresetName;
  const allowedTiers = PRESET_TIER_RULES[normalizedPreset];

  if (!allowedTiers) return true; // 未知预设默认relevant

  return allowedTiers.includes(gpuTier);
}

/**
 * 获取预设的推荐GPU级别描述
 * @param presetName - 预设名称
 * @returns 推荐的GPU描述文本
 */
export function getRecommendedTierDescription(presetName: string): string {
  const normalized = presetName.toLowerCase().replace(/[\s-]/g, '') as PresetName;

  switch (normalized) {
    case 'ultralow':
    case 'low':
      return 'Entry to Mid-Range GPUs (integrated graphics, older discrete GPUs)';
    case 'balanced':
      return 'All GPU tiers (universal benchmark)';
    case 'high':
      return 'Mid-Range to Enthusiast GPUs';
    case 'veryhigh':
      return 'High-End to Enthusiast GPUs';
    case 'extreme':
    case 'insane':
      return 'Enthusiast-tier GPUs only (RTX 4080+, RX 7900+, M3 Ultra)';
    default:
      return 'All GPU tiers';
  }
}

/**
 * 获取预设的中文推荐描述
 */
export function getRecommendedTierDescriptionZh(presetName: string): string {
  const normalized = presetName.toLowerCase().replace(/[\s-]/g, '') as PresetName;

  switch (normalized) {
    case 'ultralow':
    case 'low':
      return '入门级至中端GPU（集成显卡、旧款独立显卡）';
    case 'balanced':
      return '所有GPU级别（通用基准测试）';
    case 'high':
      return '中端至旗舰级GPU';
    case 'veryhigh':
      return '高端至旗舰级GPU';
    case 'extreme':
    case 'insane':
      return '仅限旗舰级GPU（RTX 4080+、RX 7900+、M3 Ultra）';
    default:
      return '所有GPU级别';
  }
}
