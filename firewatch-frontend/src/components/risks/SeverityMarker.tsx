/**
 * SeverityMarker — the severity glyph used in chips, legends and lists. Which
 * shape it draws depends on the active severity palette:
 *   - 'standard' (the default, matches the approved mockup): a small solid
 *     color square. Color alone is enough here because Standard is the
 *     everyday look, not the accessibility mode.
 *   - 'cvd' (opt-in, color-blind safe): the four-step SeverityMeter, so the
 *     level never depends on color alone.
 *
 * Reads the palette from ThemeContext by default; pass `palette` to override
 * it (used by the Settings > Appearance previews, which show both options
 * side by side regardless of which one is active).
 */
import { cn } from '@/lib/utils'
import { usePalette, type SeverityPalette } from '@/context/ThemeContext'
import type { SeverityLabel } from '@/types'
import { SeverityMeter } from './SeverityMeter'

const SQUARE_CLASS: Record<SeverityLabel, string> = {
  Low: 'bg-sev-low',
  Medium: 'bg-sev-medium',
  High: 'bg-sev-high',
  Critical: 'bg-sev-critical',
}

interface SeverityMarkerProps {
  severity: SeverityLabel
  palette?: SeverityPalette
  className?: string
}

export function SeverityMarker({ severity, palette, className }: Readonly<SeverityMarkerProps>) {
  const activePalette = usePalette()
  const resolvedPalette = palette ?? activePalette

  if (resolvedPalette === 'cvd') {
    return <SeverityMeter severity={severity} className={className} />
  }

  return (
    <span
      aria-hidden="true"
      className={cn('inline-block h-[7px] w-[7px] shrink-0 rounded-[1px]', SQUARE_CLASS[severity], className)}
    />
  )
}
