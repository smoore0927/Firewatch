/**
 * SeverityMeter — a four-step meter glyph (Low..Critical) so severity never
 * depends on color alone. Always paired with visible text; decorative only.
 */
import { cn } from '@/lib/utils'
import type { SeverityLabel } from '@/types'

const HEIGHTS = ['h-1', 'h-1.5', 'h-2', 'h-2.5'] as const

const FILLED_COUNT: Record<SeverityLabel, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
}

const FILL_CLASS: Record<SeverityLabel, string> = {
  Low: 'bg-sev-low',
  Medium: 'bg-sev-medium',
  High: 'bg-sev-high',
  Critical: 'bg-sev-critical',
}

export function SeverityMeter({
  severity,
  className,
}: Readonly<{ severity: SeverityLabel; className?: string }>) {
  const filled = FILLED_COUNT[severity]
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex items-end gap-px', className)}
    >
      {HEIGHTS.map((h, i) => (
        <span
          key={h}
          className={cn(
            'w-[3px] rounded-[1px]',
            h,
            i < filled ? FILL_CLASS[severity] : 'bg-muted-foreground/30',
          )}
        />
      ))}
    </span>
  )
}
