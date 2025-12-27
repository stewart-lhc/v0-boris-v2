/**
 * 设备特定的渲染预设配置
 *
 * PC和手机GPU性能差距巨大：
 * - 手机旗舰 (Adreno 750+, Apple A17 Pro) ≈ PC入门/中端
 * - 手机中端 (Adreno 6xx, Mali-G5x) ≈ PC集显
 *
 * 因此，相同预设名称在不同设备上应该有不同的渲染参数，
 * 确保：
 * - PC的balanced对应中端PC GPU的合理负载
 * - Phone的balanced对应中端手机GPU的合理负载
 * - Phone的extreme只有旗舰手机才能流畅运行
 */

export type PresetNameKey =
  | 'ultraLow'
  | 'low'
  | 'balanced'
  | 'high'
  | 'veryHigh'
  | 'extreme'
  | 'insane'
  | 'reset';

export type DeviceType = 'pc' | 'phone';

export interface PresetConfig {
  nameKey: PresetNameKey;
  kernelIterations: number;
  stepSize: number;
  resolutionScale: number;
  maxRaySteps?: number;
  bisectIterations?: number;
}

/**
 * PC端预设配置
 *
 * 目标GPU性能参考：
 * - ultraLow: Intel UHD 集显、GT 1030
 * - low: GTX 1050、RX 550
 * - balanced: GTX 1060、RX 580、M1
 * - high: RTX 3060、RX 6600、M1 Pro
 * - veryHigh: RTX 3080、RX 6800、M2 Max
 * - extreme: RTX 4080、RX 7900 XT、M3 Max
 * - insane: RTX 4090、M3 Ultra
 */
export const PRESETS_PC: PresetConfig[] = [
  { nameKey: 'ultraLow', kernelIterations: 2, stepSize: 0.008, resolutionScale: 0.25 },
  { nameKey: 'low', kernelIterations: 4, stepSize: 0.004, resolutionScale: 0.75 },
  { nameKey: 'balanced', kernelIterations: 5, stepSize: 0.002, resolutionScale: 0.95 },
  { nameKey: 'high', kernelIterations: 7, stepSize: 0.001, resolutionScale: 1.3 },
  { nameKey: 'veryHigh', kernelIterations: 10, stepSize: 0.0008, resolutionScale: 1.6 },
  { nameKey: 'extreme', kernelIterations: 15, stepSize: 0.0005, resolutionScale: 2.0, maxRaySteps: 1500, bisectIterations: 12 },
  { nameKey: 'insane', kernelIterations: 20, stepSize: 0.0003, resolutionScale: 2.5, maxRaySteps: 2500, bisectIterations: 16 },
  { nameKey: 'reset', kernelIterations: 5, stepSize: 0.002, resolutionScale: 0.95 },
];

/**
 * 手机端预设配置
 *
 * 手机GPU性能远低于PC，且需要考虑：
 * - 散热限制（持续高负载会降频）
 * - 电池消耗
 * - 屏幕尺寸较小（可用较低分辨率）
 *
 * 目标GPU性能参考：
 * - ultraLow: 入门级 (Adreno 5xx, Mali-G52)
 * - low: 中低端 (Adreno 610-619, Mali-G57)
 * - balanced: 中端 (Adreno 620-649, Mali-G68, Apple A14)
 * - high: 中高端 (Adreno 650-699, Mali-G710, Apple A15)
 * - veryHigh: 高端 (Adreno 730-740, Mali-G715, Apple A16)
 * - extreme: 旗舰 (Adreno 750, Mali-G720, Apple A17 Pro)
 * - insane: 顶级旗舰 (Adreno 750+超频, Apple A17 Pro Max性能)
 *
 * 参数调整原则：
 * - resolutionScale降低（手机屏幕小，0.5-1.0足够清晰）
 * - kernelIterations减少（手机GPU着色器性能较弱）
 * - stepSize适当增大（减少计算量）
 */
export const PRESETS_PHONE: PresetConfig[] = [
  // ultraLow: 任何手机都能运行
  { nameKey: 'ultraLow', kernelIterations: 1, stepSize: 0.015, resolutionScale: 0.2 },

  // low: 3-4年前的中端手机
  { nameKey: 'low', kernelIterations: 2, stepSize: 0.010, resolutionScale: 0.35 },

  // balanced: 当前中端手机 (如骁龙7系、天玑8000)
  { nameKey: 'balanced', kernelIterations: 3, stepSize: 0.006, resolutionScale: 0.5 },

  // high: 当前次旗舰 (如骁龙8 Gen 1、天玑9000)
  { nameKey: 'high', kernelIterations: 4, stepSize: 0.004, resolutionScale: 0.65 },

  // veryHigh: 当前旗舰 (骁龙8 Gen 2、A16)
  { nameKey: 'veryHigh', kernelIterations: 5, stepSize: 0.003, resolutionScale: 0.8 },

  // extreme: 顶级旗舰 (骁龙8 Gen 3、A17 Pro)
  { nameKey: 'extreme', kernelIterations: 6, stepSize: 0.002, resolutionScale: 0.95, maxRaySteps: 800, bisectIterations: 8 },

  // insane: 仅限最强手机，压力测试
  { nameKey: 'insane', kernelIterations: 8, stepSize: 0.0015, resolutionScale: 1.1, maxRaySteps: 1000, bisectIterations: 10 },

  // reset: 恢复到balanced
  { nameKey: 'reset', kernelIterations: 3, stepSize: 0.006, resolutionScale: 0.5 },
];

/**
 * 获取指定设备类型的预设配置
 */
export function getPresetsForDevice(deviceType: DeviceType): PresetConfig[] {
  return deviceType === 'phone' ? PRESETS_PHONE : PRESETS_PC;
}

/**
 * 根据预设名称获取预设配置
 */
export function getPresetByName(
  nameKey: PresetNameKey,
  deviceType: DeviceType
): PresetConfig | undefined {
  const presets = getPresetsForDevice(deviceType);
  return presets.find(p => p.nameKey === nameKey);
}

/**
 * 客户端设备类型检测
 * 在浏览器环境中检测当前设备是手机还是PC
 */
export function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') {
    return 'pc'; // SSR默认返回PC
  }

  const userAgent = navigator.userAgent.toLowerCase();

  // 移动设备标识
  const mobileKeywords = [
    'android',
    'webos',
    'iphone',
    'ipad',
    'ipod',
    'blackberry',
    'windows phone',
    'mobile',
    'opera mini',
    'iemobile',
  ];

  // 检查User Agent
  if (mobileKeywords.some(keyword => userAgent.includes(keyword))) {
    return 'phone';
  }

  // 检查触摸屏 + 小屏幕组合
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth < 768;

  if (hasTouch && isSmallScreen) {
    return 'phone';
  }

  return 'pc';
}

/**
 * 获取预设的英文显示名称
 */
export function getPresetDisplayName(nameKey: PresetNameKey): string {
  const nameMap: Record<PresetNameKey, string> = {
    ultraLow: 'Ultra Low',
    low: 'Low',
    balanced: 'Balanced',
    high: 'High',
    veryHigh: 'Very High',
    extreme: 'Extreme',
    insane: 'Insane',
    reset: 'Reset',
  };
  return nameMap[nameKey];
}

/**
 * 预设难度等级（用于排行榜排序）
 */
export function getPresetDifficultyLevel(nameKey: PresetNameKey): number {
  const levels: Record<PresetNameKey, number> = {
    ultraLow: 1,
    low: 2,
    balanced: 3,
    high: 4,
    veryHigh: 5,
    extreme: 6,
    insane: 7,
    reset: 3, // 等同balanced
  };
  return levels[nameKey];
}

/**
 * PC vs Phone 预设参数对比
 *
 * | Preset    | PC kernelIter | Phone kernelIter | PC resScale | Phone resScale |
 * |-----------|---------------|------------------|-------------|----------------|
 * | ultraLow  | 2             | 1                | 0.25        | 0.2            |
 * | low       | 4             | 2                | 0.75        | 0.35           |
 * | balanced  | 5             | 3                | 0.95        | 0.5            |
 * | high      | 7             | 4                | 1.3         | 0.65           |
 * | veryHigh  | 10            | 5                | 1.6         | 0.8            |
 * | extreme   | 15            | 6                | 2.0         | 0.95           |
 * | insane    | 20            | 8                | 2.5         | 1.1            |
 *
 * 关键差异：
 * - Phone的insane ≈ PC的balanced (kernelIterations相近)
 * - Phone的extreme ≈ PC的balanced-high之间
 * - Phone的resolutionScale整体降低约50%（适应小屏幕+性能限制）
 */
