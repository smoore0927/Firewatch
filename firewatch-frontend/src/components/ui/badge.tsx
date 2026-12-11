/**
 * Badge — small inline label for status, severity, categories.
 *
 * Uses class-variance-authority (CVA) to manage variant classes, the same
 * pattern as Button. Add a new variant here when you need a new colour.
 */
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  // Base styles shared across all variants
  'inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default:  'bg-primary/10 text-primary',
        secondary: 'bg-secondary text-secondary-foreground',
        outline:  'border border-border text-foreground',
        destructive: 'bg-destructive/10 text-destructive',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>['variant']>

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
