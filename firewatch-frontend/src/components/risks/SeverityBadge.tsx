/**
 * SeverityBadge — the one place risk severity is rendered.
 *
 * Pass `score` (1-25) to show the score alongside the label (e.g. "20 High"),
 * or `label` alone (e.g. inside the score card, where the number is already
 * shown large elsewhere). Omitting both / passing a null score renders the
 * muted "Unscored" state used across the register wherever there's no
 * assessment yet.
 *
 * Look depends on the active severity palette (see SeverityMarker):
 *   - 'standard': a tinted chip (bg-sev-<key>/15) with a solid color square.
 *   - 'cvd': a neutral chip (bg-muted) with the four-step SeverityMeter.
 * Pass `palette` to override the active one (used by the Appearance page's
 * side-by-side previews).
 */
import { cn } from '@/lib/utils'
import { usePalette, type SeverityPalette } from '@/context/ThemeContext'
import { scoreLabel, type SeverityLabel } from '@/types'
import { SeverityMarker } from './SeverityMarker'

interface SeverityBadgeProps {
  score?: number | null
  label?: SeverityLabel
  palette?: SeverityPalette
  className?: string
}

const TINT_CLASS: Record<SeverityLabel, string> = {
  Low: 'bg-sev-low/15',
  Medium: 'bg-sev-medium/15',
  High: 'bg-sev-high/15',
  Critical: 'bg-sev-critical/15',
}

export function SeverityBadge({ score, label, palette, className }: Readonly<SeverityBadgeProps>) {
  const activePalette = usePalette()
  const resolvedPalette = palette ?? activePalette
  const resolvedLabel = label ?? (score != null ? scoreLabel(score) : null)

  if (resolvedLabel === null) {
    return (
      <span className={cn('whitespace-nowrap text-muted-foreground italic text-xs', className)}>
        Unscored
      </span>
    )
  }

  const isCvd = resolvedPalette === 'cvd'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-medium text-foreground',
        isCvd ? 'bg-muted' : TINT_CLASS[resolvedLabel],
        className,
      )}
    >
      <SeverityMarker severity={resolvedLabel} palette={resolvedPalette} />
      {score != null && (
        <span className={cn('font-figure tabular-nums', !isCvd && 'font-semibold text-[13px]')}>{score}</span>
      )}
      {isCvd && score != null && <span aria-hidden="true">—</span>}
      <span>{resolvedLabel}</span>
    </span>
  )
}
