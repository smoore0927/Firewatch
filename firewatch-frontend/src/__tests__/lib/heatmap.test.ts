/**
 * Dashboard heatmap cell classification. Standard (the default) strengthens
 * by severity band, not count -- a Critical cell stands out the same whether
 * it holds one risk or ten, and empty cells get a faint band tint. cvd
 * (opt-in) switches from tint to solid at count > 0 and adds boundary lines
 * at every band edge, so the bands read without relying on color.
 */
import { describe, expect, it } from 'vitest'
import { cellClass, boundaryClass } from '@/pages/DashboardPage'

describe('cellClass', () => {
  it('standard: empty cells get a faint tint of their own band, regardless of band', () => {
    expect(cellClass(4, 0, 'standard')).toBe('bg-sev-low/15')     // score 4 -> Low
    expect(cellClass(10, 0, 'standard')).toBe('bg-sev-medium/15') // score 10 -> Medium
    expect(cellClass(20, 0, 'standard')).toBe('bg-sev-high/15')   // score 20 -> High
    expect(cellClass(25, 0, 'standard')).toBe('bg-sev-critical/15') // score 25 -> Critical
  })

  it('standard: occupied cells strengthen by severity band, not by count', () => {
    expect(cellClass(4, 1, 'standard')).toBe('bg-sev-low/35 text-foreground')
    expect(cellClass(4, 9, 'standard')).toBe('bg-sev-low/35 text-foreground')

    expect(cellClass(10, 1, 'standard')).toBe('bg-sev-medium/50 text-foreground dark:text-white')
    expect(cellClass(10, 9, 'standard')).toBe('bg-sev-medium/50 text-foreground dark:text-white')

    expect(cellClass(20, 1, 'standard')).toBe('bg-sev-high/70 text-foreground dark:text-white')
    expect(cellClass(20, 9, 'standard')).toBe('bg-sev-high/70 text-foreground dark:text-white')
  })

  it('standard: Critical is solid and bold regardless of count, so it always stands out', () => {
    expect(cellClass(25, 1, 'standard')).toBe('bg-sev-critical text-sev-critical-foreground font-bold')
    expect(cellClass(25, 9, 'standard')).toBe('bg-sev-critical text-sev-critical-foreground font-bold')
  })

  it('cvd: solid fill once count > 0, faint tint when empty, regardless of count', () => {
    expect(cellClass(20, 0, 'cvd')).toBe('bg-sev-high/25')
    expect(cellClass(20, 1, 'cvd')).toBe('bg-sev-high text-sev-high-foreground')
    expect(cellClass(20, 9, 'cvd')).toBe('bg-sev-high text-sev-high-foreground')
  })
})

describe('boundaryClass (cvd-only band-boundary lines)', () => {
  it('draws a top border where the cell above crosses into a different band', () => {
    // likelihood 2, impact 3 = score 6 (Medium); likelihood 3, impact 3 = score 9 (still Medium: <=12)
    // likelihood 4, impact 3 = score 12 (Medium); likelihood 5, impact 3 = score 15 (High) -> boundary at L=4
    expect(boundaryClass(4, 3)).toContain('border-t-2')
    expect(boundaryClass(4, 3)).toContain('border-t-foreground')
  })

  it('draws a right border where the cell to the right crosses into a different band', () => {
    // likelihood 4, impact 1 = score 4 (Low); likelihood 4, impact 2 = score 8 (Medium) -> boundary at I=1
    expect(boundaryClass(4, 1)).toContain('border-r-2')
    expect(boundaryClass(4, 1)).toContain('border-r-foreground')
  })

  it('draws no border between two cells in the same band', () => {
    // likelihood 1, impact 1 = score 1 (Low); likelihood 2, impact 1 = score 2 (Low); likelihood 1, impact 2 = score 2 (Low)
    expect(boundaryClass(1, 1)).toBe('')
  })

  it('never draws a border on the outer edge of the grid', () => {
    // likelihood 5, impact 5 = score 25, the last row/column: no neighbour to compare against
    expect(boundaryClass(5, 5)).toBe('')
  })
})
