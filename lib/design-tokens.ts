/**
 * Design Tokens - 全站统一设计系统
 * 所有间距、字体、颜色等都从这里定义
 */

export const spacing = {
  section: {
    y: 'py-20 md:py-32',
    ySmall: 'py-12 md:py-20',
  },
  container: {
    x: 'px-4',
    maxWidth: 'container mx-auto',
  },
  content: {
    maxWidthNarrow: 'max-w-2xl mx-auto',
    maxWidthMedium: 'max-w-4xl mx-auto',
    maxWidthWide: 'max-w-6xl mx-auto',
  },
  gap: {
    xs: 'gap-2',
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
    xl: 'gap-12',
  },
  margin: {
    xs: 'mb-2',
    sm: 'mb-4',
    md: 'mb-6',
    lg: 'mb-8',
    xl: 'mb-12',
    xxl: 'mb-16',
  },
} as const

export const typography = {
  heading: {
    h1: 'text-4xl font-bold tracking-tight md:text-6xl lg:text-7xl',
    h2: 'text-3xl font-bold tracking-tight md:text-4xl',
    h3: 'text-2xl font-bold tracking-tight md:text-3xl',
    h4: 'text-xl font-semibold',
  },
  body: {
    large: 'text-xl leading-relaxed',
    medium: 'text-lg leading-relaxed',
    normal: 'text-base leading-relaxed',
    small: 'text-sm',
  },
  muted: 'text-muted-foreground',
  balance: 'text-balance',
} as const

export const button = {
  size: {
    default: '',
    lg: 'text-lg px-8 py-6',
  },
  effect: {
    glow: 'glow-effect',
  },
} as const

export const card = {
  default: 'border-border/50 bg-card/50 backdrop-blur',
} as const

export const grid = {
  features: 'grid gap-6 md:grid-cols-2 lg:grid-cols-3',
  twoCol: 'grid gap-6 md:grid-cols-2',
} as const