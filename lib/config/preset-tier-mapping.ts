/**
 * Preset ↔ GPU Tier 映射配置
 *
 * 定义每个测试预设允许的GPU级别，用于排行榜公平竞争过滤。
 * - 低难度预设（ultralow/low）：仅允许入门级和中端GPU
 * - 中难度预设（balanced）：对所有GPU开放（通用基准）
 * - 高难度预设（high/veryhigh）：仅允许中高端GPU
 * - 极限预设（extreme/insane）：仅允许旗舰级GPU
 *
 * 设备类型特定规则 (2024-12):
 * - PC: 严格的tier要求（桌面GPU性能差异大）
 * - Phone: 放宽的tier要求（移动GPU最高只能达到Mid-Range）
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

export type DeviceType = 'phone' | 'pc';

/**
 * PC端预设允许的GPU级别列表
 * - 不在列表中的GPU提交仍会被接受，但会标记为 isRelevantForPreset: false
 * - Unknown tier 仅允许参与 balanced 预设（防止垃圾数据污染专项排行榜）
 *
 * 安全更新 (2024-12): 移除 Unknown 从大多数预设，防止广告注入攻击
 * 例如 "INSTAGRAM 218XL" 这类垃圾 GPU 名称会被分类为 Unknown，
 * 之前可以霸占所有排行榜，现在只能出现在 balanced 基准中
 */
export const PRESET_TIER_RULES_PC: Record<PresetName, GpuTier[]> = {
  // 低难度：集成显卡、旧GPU（不允许 Unknown，防止垃圾数据）
  ultralow: ['Entry', 'Mid-Range'],
  low: ['Entry', 'Mid-Range'],

  // 通用基准：对所有GPU开放（包括 Unknown，作为唯一的容错入口）
  balanced: ['Entry', 'Mid-Range', 'High-End', 'Enthusiast', 'Unknown'],

  // 中高难度：排除入门级和未知
  high: ['Mid-Range', 'High-End', 'Enthusiast'],
  veryhigh: ['High-End', 'Enthusiast'],

  // 极限难度：仅旗舰级（绝不允许 Unknown）
  extreme: ['Enthusiast'],
  insane: ['Enthusiast'],
};

/**
 * 移动端预设允许的GPU级别列表
 *
 * 移动端GPU最高只能分类到 Mid-Range（Adreno 750+, Mali-G79, Apple A17）
 * 因此放宽高难度预设的要求，允许最佳移动GPU参与公平竞争
 *
 * 设计理念：
 * - 移动端的 "Mid-Range" 相当于移动端的旗舰级
 * - 移动端没有 "High-End" 或 "Enthusiast" GPU
 * - 让最好的移动设备也能参与 extreme/insane 预设的排行榜
 */
export const PRESET_TIER_RULES_PHONE: Record<PresetName, GpuTier[]> = {
  // 低难度：所有移动GPU都可参与
  ultralow: ['Entry', 'Mid-Range'],
  low: ['Entry', 'Mid-Range'],

  // 通用基准：对所有GPU开放
  balanced: ['Entry', 'Mid-Range', 'Unknown'],

  // 中高难度：仅中端及以上（移动端中端=旗舰手机）
  high: ['Mid-Range'],
  veryhigh: ['Mid-Range'],

  // 极限难度：仅中端（最好的移动GPU，如Adreno 750+, Apple A17 Pro）
  extreme: ['Mid-Range'],
  insane: ['Mid-Range'],
};

/**
 * 兼容性导出 - 默认使用PC规则
 * @deprecated 请使用 getPresetTierRules(deviceType) 代替
 */
export const PRESET_TIER_RULES = PRESET_TIER_RULES_PC;

/**
 * 获取指定设备类型的预设规则
 * @param deviceType - 设备类型 ('phone' | 'pc')
 * @returns 预设规则映射
 */
export function getPresetTierRules(deviceType: DeviceType): Record<PresetName, GpuTier[]> {
  return deviceType === 'phone' ? PRESET_TIER_RULES_PHONE : PRESET_TIER_RULES_PC;
}

/**
 * 检查GPU Tier是否与Preset匹配
 * @param presetName - 预设名称（小写）
 * @param gpuTier - GPU级别
 * @param deviceType - 设备类型，默认为 'pc'
 * @returns 是否匹配（公平竞争）
 */
export function isPresetRelevantForTier(
  presetName: string | null | undefined,
  gpuTier: GpuTier,
  deviceType: DeviceType = 'pc'
): boolean {
  if (!presetName) return true; // 无预设时默认relevant

  const normalizedPreset = presetName.toLowerCase().replace(/[\s-]/g, '') as PresetName;
  const rules = getPresetTierRules(deviceType);
  const allowedTiers = rules[normalizedPreset];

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
