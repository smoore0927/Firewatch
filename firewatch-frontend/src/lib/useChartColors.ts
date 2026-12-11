/**
 * useChartColors — Recharts (and html2canvas, for the PDF export) take literal
 * color strings, not CSS variables. This reads the current theme/palette's HSL
 * custom properties off <html> and converts them to hex, recomputing whenever
 * the resolved theme, severity palette or style changes.
 *
 * In jsdom (tests) the custom properties are empty, so each color falls back
 * to a sensible default rather than crashing on an unparsable HSL string.
 */
import { useEffect, useState } from 'react'
import { useTheme } from '@/context/ThemeContext'

export interface ChartColors {
  low: string
  medium: string
  high: string
  critical: string
  chart1: string
  chart2: string
  mutedForeground: string
  border: string
  popover: string
  popoverForeground: string
}

const FALLBACKS: ChartColors = {
  low: '#4ade80',
  medium: '#eab308',
  high: '#f97316',
  critical: '#ef4444',
  chart1: '#374151',
  chart2: '#9ca3af',
  mutedForeground: '#6b7280',
  border: '#374151',
  popover: '#1f2937',
  popoverForeground: '#f3f4f6',
}

function hslToHex(hsl: string, fallback: string): string {
  const parts = hsl.trim().split(/\s+/)
  if (parts.length < 3) return fallback
  const h = Number.parseFloat(parts[0])
  const s = Number.parseFloat(parts[1])
  const l = Number.parseFloat(parts[2])
  if (Number.isNaN(h) || Number.isNaN(s) || Number.isNaN(l)) return fallback

  const sNorm = s / 100
  const lNorm = l / 100
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = lNorm - c / 2
  let r: number
  let g: number
  let b: number
  if (h < 60) { r = c; g = x; b = 0 }
  else if (h < 120) { r = x; g = c; b = 0 }
  else if (h < 180) { r = 0; g = c; b = x }
  else if (h < 240) { r = 0; g = x; b = c }
  else if (h < 300) { r = x; g = 0; b = c }
  else { r = c; g = 0; b = x }

  const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function readVar(name: string): string {
  if (typeof window === 'undefined') return ''
  return getComputedStyle(document.documentElement).getPropertyValue(name)
}

function readColors(): ChartColors {
  return {
    low: hslToHex(readVar('--sev-low'), FALLBACKS.low),
    medium: hslToHex(readVar('--sev-medium'), FALLBACKS.medium),
    high: hslToHex(readVar('--sev-high'), FALLBACKS.high),
    critical: hslToHex(readVar('--sev-critical'), FALLBACKS.critical),
    chart1: hslToHex(readVar('--chart-1'), FALLBACKS.chart1),
    chart2: hslToHex(readVar('--chart-2'), FALLBACKS.chart2),
    mutedForeground: hslToHex(readVar('--muted-foreground'), FALLBACKS.mutedForeground),
    border: hslToHex(readVar('--border'), FALLBACKS.border),
    popover: hslToHex(readVar('--popover'), FALLBACKS.popover),
    popoverForeground: hslToHex(readVar('--popover-foreground'), FALLBACKS.popoverForeground),
  }
}

export function useChartColors(): ChartColors {
  const { resolvedTheme, palette, style } = useTheme()
  const [colors, setColors] = useState<ChartColors>(() => readColors())

  useEffect(() => {
    setColors(readColors())
  }, [resolvedTheme, palette, style])

  return colors
}
