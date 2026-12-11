/**
 * StatusBadge — plain text with a shape icon standing in for status (no
 * chip/border), since status isn't risk severity and gets no hue. Covers
 * every risk status and every response status label.
 */
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from '@/components/risks/StatusBadge'
import { RISK_STATUS_LABELS } from '@/lib/constants'
import type { RiskStatus, ResponseStatus } from '@/types'

const RESPONSE_STATUS_LABELS: Record<ResponseStatus, string> = {
  planned: 'Planned',
  in_progress: 'In Progress',
  completed: 'Completed',
  deferred: 'Deferred',
}

describe('StatusBadge', () => {
  it.each(Object.keys(RISK_STATUS_LABELS) as RiskStatus[])(
    'renders the label for risk status "%s"',
    (status) => {
      render(<StatusBadge status={status} label={RISK_STATUS_LABELS[status]} />)
      expect(screen.getByText(RISK_STATUS_LABELS[status])).toBeInTheDocument()
    },
  )

  it.each(Object.keys(RESPONSE_STATUS_LABELS) as ResponseStatus[])(
    'renders the label for response status "%s"',
    (status) => {
      render(<StatusBadge status={status} label={RESPONSE_STATUS_LABELS[status]} />)
      expect(screen.getByText(RESPONSE_STATUS_LABELS[status])).toBeInTheDocument()
    },
  )

  it('renders a shape glyph alongside the label', () => {
    const { container } = render(<StatusBadge status="open" label="Open" />)
    expect(container.querySelectorAll('span[aria-hidden="true"]').length).toBeGreaterThan(0)
  })

  it('renders as plain text, with no chip background', () => {
    const { container } = render(<StatusBadge status="open" label="Open" />)
    const wrapper = container.querySelector('span')
    expect(wrapper?.className).not.toContain('bg-')
  })

  it('mutes the text for a closed risk', () => {
    render(<StatusBadge status="closed" label="Closed" />)
    expect(screen.getByText('Closed').className).toContain('text-muted-foreground')
  })
})
