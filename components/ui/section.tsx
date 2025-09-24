import { cn } from '@/lib/utils'
import { spacing } from '@/lib/design-tokens'

interface SectionProps {
  children: React.ReactNode
  className?: string
  id?: string
  background?: 'default' | 'muted'
  size?: 'normal' | 'small'
}

export function Section({ 
  children, 
  className, 
  id,
  background = 'default',
  size = 'normal'
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        size === 'normal' ? spacing.section.y : spacing.section.ySmall,
        background === 'muted' && 'bg-muted/20',
        className
      )}
    >
      {children}
    </section>
  )
}

interface SectionContainerProps {
  children: React.ReactNode
  className?: string
}

export function SectionContainer({ children, className }: SectionContainerProps) {
  return (
    <div className={cn(spacing.container.maxWidth, spacing.container.x, className)}>
      {children}
    </div>
  )
}

interface SectionHeaderProps {
  title: string
  description?: string
  className?: string
  maxWidth?: 'narrow' | 'medium' | 'wide'
}

export function SectionHeader({ 
  title, 
  description, 
  className,
  maxWidth = 'narrow'
}: SectionHeaderProps) {
  const maxWidthClass = {
    narrow: spacing.content.maxWidthNarrow,
    medium: spacing.content.maxWidthMedium,
    wide: spacing.content.maxWidthWide,
  }[maxWidth]

  return (
    <div className={cn(maxWidthClass, 'text-center', spacing.margin.xxl, className)}>
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-4">{title}</h2>
      {description && (
        <p className="text-lg text-muted-foreground text-balance">{description}</p>
      )}
    </div>
  )
}