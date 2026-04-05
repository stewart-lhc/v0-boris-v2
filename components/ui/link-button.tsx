import { Link } from '@/navigation'
import { Button } from '@/components/ui/button'
import type { VariantProps } from 'class-variance-authority'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface LinkButtonProps extends VariantProps<typeof buttonVariants> {
  href: string
  children: React.ReactNode
  className?: string
  icon?: React.ReactNode
  title?: string
}

/**
 * 统一的链接按钮组件
 * 使用 asChild 模式，自动处理 cursor 样式
 */
export function LinkButton({ 
  href, 
  children, 
  variant, 
  size = 'lg',
  className,
  icon,
  title
}: LinkButtonProps) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link href={href} title={title}>
        {icon && <span className="mr-2">{icon}</span>}
        {children}
      </Link>
    </Button>
  )
}