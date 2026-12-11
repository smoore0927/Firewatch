/**
 * StatusBadge — status is not risk severity, so it carries no hue: plain text
 * with a small shape glyph standing in for color, no chip/border. Glyphs
 * match the Lookout mockup's `.s .st` treatment: a 9px circle outline, with
 * in_progress half-filled, mitigated/completed/closed filled, and
 * accepted/deferred a short dash.
 */
import { cn } from '@/lib/utils'
import type { RiskStatus, ResponseStatus } from '@/types'

interface StatusIconProps {
  status: RiskStatus | ResponseStatus
  className?: string
}

/**
 * Renders the shape glyph for a risk or response status. A plain switch
 * (rather than a lookup table of components) keeps this a simple, static
 * span so it never re-creates a component reference on each render.
 */
export function StatusIcon({ status, className }: Readonly<StatusIconProps>) {
  const base = 'inline-block shrink-0 rounded-full border-[1.5px] border-muted-foreground'
  switch (status) {
    case 'open':
    case 'planned':
      return <span className={cn(base, className)} aria-hidden="true" />
    case 'in_progress':
      return (
        <span
          className={cn(base, className)}
          style={{ background: 'linear-gradient(90deg, currentColor 50%, transparent 50%)', color: 'hsl(var(--muted-foreground))' }}
          aria-hidden="true"
        />
      )
    case 'mitigated':
    case 'completed':
    case 'closed':
      return (
        <span
          className={cn(base, className)}
          style={{ background: 'hsl(var(--muted-foreground))' }}
          aria-hidden="true"
        />
      )
    case 'accepted':
    case 'deferred':
      return (
        <span
          className="inline-block shrink-0 h-[2px] w-[9px] rounded-[1px] bg-muted-foreground"
          aria-hidden="true"
        />
      )
    default:
      return null
  }
}

interface StatusBadgeProps {
  status: RiskStatus | ResponseStatus
  label: string
  className?: string
}

export function StatusBadge({ status, label, className }: Readonly<StatusBadgeProps>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-foreground',
        status === 'closed' && 'text-muted-foreground',
        className,
      )}
    >
      <StatusIcon status={status} className="h-[9px] w-[9px]" />
      {label}
    </span>
  )
}
