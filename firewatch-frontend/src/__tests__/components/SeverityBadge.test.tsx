/**
 * SeverityMeter / SeverityMarker / SeverityBadge.
 *
 * Two palettes, two looks:
 *   - 'standard' (the default, matches the approved mockup): a solid color
 *     square marker, tinted chip background, no dash between score and label.
 *   - 'cvd' (opt-in, color-blind safe): the four-step SeverityMeter, neutral
 *     chip, so severity never depends on color alone.
 *
 * These components read the palette from ThemeContext by default (defaulting
 * to 'standard' outside a <ThemeProvider>, e.g. in these tests), or take an
 * explicit `palette` override, which the Appearance page's side-by-side
 * previews rely on.
 */
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SeverityMeter } from '@/components/risks/SeverityMeter'
import { SeverityMarker } from '@/components/risks/SeverityMarker'
import { SeverityBadge } from '@/components/risks/SeverityBadge'
import { scoreLabel } from '@/types'

function filledBarCount(container: HTMLElement): number {
  const bars = container.querySelectorAll('span[aria-hidden="true"] > span')
  return Array.from(bars).filter((bar) => !bar.className.includes('muted-foreground')).length
}

describe('SeverityMeter', () => {
  it('fills 1 bar for Low', () => {
    const { container } = render(<SeverityMeter severity="Low" />)
    expect(filledBarCount(container)).toBe(1)
  })

  it('fills 2 bars for Medium', () => {
    const { container } = render(<SeverityMeter severity="Medium" />)
    expect(filledBarCount(container)).toBe(2)
  })

  it('fills 3 bars for High', () => {
    const { container } = render(<SeverityMeter severity="High" />)
    expect(filledBarCount(container)).toBe(3)
  })

  it('fills 4 bars for Critical', () => {
    const { container } = render(<SeverityMeter severity="Critical" />)
    expect(filledBarCount(container)).toBe(4)
  })

  it('is aria-hidden, since it is always paired with text', () => {
    const { container } = render(<SeverityMeter severity="High" />)
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })
})

describe('SeverityMarker', () => {
  it('renders a solid square (no meter) in standard mode', () => {
    const { container } = render(<SeverityMarker severity="High" palette="standard" />)
    expect(container.querySelector('span[aria-hidden="true"] > span')).toBeNull()
    const square = container.querySelector('span[aria-hidden="true"]')
    expect(square?.className).toContain('bg-sev-high')
  })

  it('renders the four-step meter in cvd mode, with the right fill count', () => {
    const { container } = render(<SeverityMarker severity="High" palette="cvd" />)
    expect(filledBarCount(container)).toBe(3)
  })

  it('defaults to standard (a square) outside a ThemeProvider', () => {
    const { container } = render(<SeverityMarker severity="Low" />)
    expect(filledBarCount(container)).toBe(0)
    expect(container.querySelector('[aria-hidden="true"]')?.className).toContain('bg-sev-low')
  })
})

describe('SeverityBadge in standard mode (default)', () => {
  const EDGES: [number, string][] = [
    [5, 'Low'],
    [6, 'Medium'],
    [12, 'Medium'],
    [13, 'High'],
    [20, 'High'],
    [21, 'Critical'],
  ]

  it.each(EDGES)('score %i renders the %s label with a square marker, no meter', (score, label) => {
    const { container } = render(<SeverityBadge score={score} />)
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByText(String(score))).toBeInTheDocument()
    expect(filledBarCount(container)).toBe(0)
    expect(screen.queryByText('—')).not.toBeInTheDocument()
  })

  it('tints the chip background with the severity color at low opacity', () => {
    const { container } = render(<SeverityBadge score={20} />)
    const chip = container.querySelector('span')
    expect(chip?.className).toContain('bg-sev-high/15')
  })

  it('renders just the label, no score, when only a label is given', () => {
    render(<SeverityBadge label="High" />)
    expect(screen.getByText('High')).toBeInTheDocument()
    expect(screen.queryByText('20')).not.toBeInTheDocument()
  })

  it('renders muted "Unscored" text with no marker when there is no score or label', () => {
    render(<SeverityBadge score={null} />)
    const unscored = screen.getByText('Unscored')
    expect(unscored).toBeInTheDocument()
    expect(unscored.parentElement?.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('agrees with scoreLabel across the whole 1-25 range', () => {
    for (let score = 1; score <= 25; score++) {
      render(<SeverityBadge score={score} />)
    }
    expect(scoreLabel(1)).toBe('Low')
    expect(scoreLabel(25)).toBe('Critical')
  })
})

describe('SeverityBadge in cvd mode (via palette prop override)', () => {
  const EDGES: [number, string][] = [
    [5, 'Low'],
    [6, 'Medium'],
    [12, 'Medium'],
    [13, 'High'],
    [20, 'High'],
    [21, 'Critical'],
  ]

  it.each(EDGES)('score %i renders the %s label and matching meter fill', (score, label) => {
    const { container } = render(<SeverityBadge score={score} palette="cvd" />)
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByText(String(score))).toBeInTheDocument()
    const expectedFilled = { Low: 1, Medium: 2, High: 3, Critical: 4 }[label]
    expect(filledBarCount(container)).toBe(expectedFilled)
  })

  it('keeps the neutral bg-muted chip and the score/label dash', () => {
    const { container } = render(<SeverityBadge score={20} palette="cvd" />)
    const chip = container.querySelector('span')
    expect(chip?.className).toContain('bg-muted')
    expect(chip?.className).not.toContain('bg-sev-high/15')
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})
