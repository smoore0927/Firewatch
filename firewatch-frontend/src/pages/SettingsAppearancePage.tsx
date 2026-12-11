import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { useTheme, type Theme, type SeverityPalette, type ThemeStyle } from '@/context/ThemeContext'
import { cn } from '@/lib/utils'
import { SeverityBadge } from '@/components/risks/SeverityBadge'
import type { SeverityLabel } from '@/types'

interface Option {
  value: Theme
  name: string
  description: string
  Icon: LucideIcon
}

const OPTIONS: Option[] = [
  {
    value: 'light',
    name: 'Light',
    description: 'Light background, dark text. The default.',
    Icon: Sun,
  },
  {
    value: 'dark',
    name: 'Dark',
    description: 'Dark background, light text.',
    Icon: Moon,
  },
  {
    value: 'system',
    name: 'System',
    description: 'Match your operating system.',
    Icon: Monitor,
  },
]

interface StyleOption {
  value: ThemeStyle
  name: string
  description: string
  /** Static preview swatches (sidebar, page, panel, accent) -- shown as-is in either style. */
  swatches: string[]
}

const STYLE_OPTIONS: StyleOption[] = [
  {
    value: 'lookout',
    name: 'Lookout',
    description: 'Spruce sidebar, sage-gray page and ember accents. The default.',
    swatches: ['#1d3a30', '#e9ede7', '#f9fbf7', '#e07a3a'],
  },
  {
    value: 'classic',
    name: 'Classic',
    description: 'The original Firewatch look: white panels, slate grays and blue accents.',
    swatches: ['#ffffff', '#f1f5f9', '#ffffff', '#3b82f6'],
  },
]

interface PaletteOption {
  value: SeverityPalette
  name: string
  description: string
}

const PALETTE_OPTIONS: PaletteOption[] = [
  {
    value: 'standard',
    name: 'Standard',
    description: 'Green, yellow, orange and red.',
  },
  {
    value: 'cvd',
    name: 'Color-blind safe',
    description: 'Low is blue and the other colors are spread further apart in lightness. Severity chips add a four-step meter and the heatmap marks band boundaries, so the level never depends on color alone.',
  },
]

const PREVIEW_LABELS: SeverityLabel[] = ['Low', 'Medium', 'High', 'Critical']

export default function SettingsAppearancePage() {
  const { theme, setTheme, palette, setPalette, style, setStyle } = useTheme()

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Appearance</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Choose how Firewatch looks. Each style has a light and dark theme; System matches your operating system setting.
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium mb-2">Style</legend>
        {STYLE_OPTIONS.map(({ value, name, description, swatches }) => {
          const selected = style === value
          return (
            <label
              key={value}
              className={cn(
                'flex items-start gap-4 rounded-md border p-4 transition-colors cursor-pointer',
                selected
                  ? 'border-primary bg-accent/50 ring-2 ring-primary'
                  : 'border-border hover:bg-accent/30',
              )}
            >
              <input
                type="radio"
                name="style"
                value={value}
                checked={selected}
                onChange={() => setStyle(value)}
                className="sr-only"
              />
              <div className="flex shrink-0 mt-0.5 overflow-hidden rounded-sm border border-border" aria-hidden="true">
                {swatches.map((color, i) => (
                  <span key={i} className="h-5 w-3" style={{ backgroundColor: color }} />
                ))}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
              </div>
            </label>
          )
        })}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium mb-2">Theme</legend>
        {OPTIONS.map(({ value, name, description, Icon }) => {
          const selected = theme === value
          return (
            <label
              key={value}
              className={cn(
                'flex items-start gap-4 rounded-md border p-4 transition-colors cursor-pointer',
                selected
                  ? 'border-primary bg-accent/50 ring-2 ring-primary'
                  : 'border-border hover:bg-accent/30',
              )}
            >
              <input
                type="radio"
                name="theme"
                value={value}
                checked={selected}
                onChange={() => setTheme(value)}
                className="sr-only"
              />
              <Icon
                className={cn(
                  'h-5 w-5 mt-0.5 shrink-0',
                  selected ? 'text-primary' : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
              </div>
            </label>
          )
        })}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium mb-2">Severity colors</legend>
        {PALETTE_OPTIONS.map(({ value, name, description }) => {
          const selected = palette === value
          return (
            <label
              key={value}
              className={cn(
                'flex items-start gap-4 rounded-md border p-4 transition-colors cursor-pointer',
                selected
                  ? 'border-primary bg-accent/50 ring-2 ring-primary'
                  : 'border-border hover:bg-accent/30',
              )}
            >
              <input
                type="radio"
                name="palette"
                value={value}
                checked={selected}
                onChange={() => setPalette(value)}
                className="sr-only"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
                <div data-palette={value} className="flex items-center gap-2 mt-3">
                  {PREVIEW_LABELS.map((label) => (
                    <SeverityBadge key={label} label={label} palette={value} />
                  ))}
                </div>
              </div>
            </label>
          )
        })}
      </fieldset>
    </div>
  )
}
