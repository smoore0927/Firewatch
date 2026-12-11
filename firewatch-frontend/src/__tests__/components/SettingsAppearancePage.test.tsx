/**
 * SettingsAppearancePage — the "Severity colors" fieldset lets users opt into
 * the color-blind-safe palette. Choosing it must call setPalette('cvd') (which
 * sets the data-palette attribute) and show as selected.
 */
import { describe, expect, it, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ThemeProvider } from '@/context/ThemeContext'
import SettingsAppearancePage from '@/pages/SettingsAppearancePage'

afterEach(() => {
  window.localStorage.clear()
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-palette')
  document.documentElement.removeAttribute('data-style')
})

function renderPage() {
  return render(
    <ThemeProvider>
      <SettingsAppearancePage />
    </ThemeProvider>,
  )
}

describe('SettingsAppearancePage severity colors', () => {
  it('defaults to Standard selected', () => {
    renderPage()
    const standardRadio = screen.getByRole('radio', { name: /Standard/ }) as HTMLInputElement
    expect(standardRadio.checked).toBe(true)
  })

  it('choosing Color-blind safe sets the data-palette attribute and shows as selected', () => {
    renderPage()
    const cvdRadio = screen.getByRole('radio', { name: /Color-blind safe/ }) as HTMLInputElement
    fireEvent.click(cvdRadio)
    expect(cvdRadio.checked).toBe(true)
    expect(document.documentElement.getAttribute('data-palette')).toBe('cvd')
  })

  it('shows a live preview of both palettes, each with its own marker style', () => {
    renderPage()
    const standardPreview = document.querySelector('[data-palette="standard"]')
    const cvdPreview = document.querySelector('[data-palette="cvd"]')
    expect(standardPreview).not.toBeNull()
    expect(cvdPreview).not.toBeNull()
    // Standard previews a solid square marker (no meter bars).
    expect(standardPreview?.querySelector('span[aria-hidden="true"] > span')).toBeNull()
    // cvd previews the four-step meter.
    expect(cvdPreview?.querySelectorAll('span[aria-hidden="true"] > span').length).toBeGreaterThan(0)
  })

  it('no longer shows the old always-on meter help line', () => {
    renderPage()
    expect(screen.queryByText(/Severity chips also show a four-step meter/)).not.toBeInTheDocument()
  })
})

describe('SettingsAppearancePage style', () => {
  it('defaults to Lookout and switching to Classic sets data-style', () => {
    renderPage()
    const lookout = screen.getByRole('radio', { name: /Lookout/ }) as HTMLInputElement
    const classic = screen.getByRole('radio', { name: /Classic/ }) as HTMLInputElement
    expect(lookout.checked).toBe(true)
    fireEvent.click(classic)
    expect(classic.checked).toBe(true)
    expect(document.documentElement.getAttribute('data-style')).toBe('classic')
  })
})
