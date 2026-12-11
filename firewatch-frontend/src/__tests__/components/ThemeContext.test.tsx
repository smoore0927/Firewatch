/**
 * ThemeContext defaulting behaviour.
 *
 * "Lookout" makes light the default theme: with nothing (or an invalid
 * value) in localStorage, the provider must resolve to light and leave the
 * `dark` class off <html>. A previously stored 'dark' choice must still win.
 *
 * The severity palette preference works the same way, but via a `data-palette`
 * attribute instead of a class: 'standard' (the default) removes it, 'cvd'
 * sets it, so the Appearance page's nested previews (Step 1's CSS selectors)
 * work regardless of which one is active.
 */
import { describe, expect, it, afterEach } from 'vitest'
import { render, waitFor, screen, fireEvent } from '@testing-library/react'
import { ThemeProvider, useTheme } from '@/context/ThemeContext'

afterEach(() => {
  window.localStorage.clear()
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-palette')
})

describe('ThemeProvider defaulting', () => {
  it('resolves to light with empty localStorage', async () => {
    window.localStorage.clear()
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>,
    )
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(false)
    })
  })

  it('keeps a stored dark preference', async () => {
    window.localStorage.setItem('firewatch.theme', 'dark')
    render(
      <ThemeProvider>
        <div>content</div>
      </ThemeProvider>,
    )
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(true)
    })
  })
})

function PaletteProbe() {
  const { palette, setPalette } = useTheme()
  return (
    <div>
      <span data-testid="palette-value">{palette}</span>
      <button onClick={() => setPalette('cvd')}>go cvd</button>
    </div>
  )
}

describe('ThemeProvider severity palette', () => {
  it('defaults to standard with no data-palette attribute', async () => {
    window.localStorage.clear()
    render(
      <ThemeProvider>
        <PaletteProbe />
      </ThemeProvider>,
    )
    await waitFor(() => {
      expect(screen.getByTestId('palette-value').textContent).toBe('standard')
    })
    expect(document.documentElement.hasAttribute('data-palette')).toBe(false)
  })

  it('setPalette("cvd") sets the attribute and persists it', async () => {
    window.localStorage.clear()
    render(
      <ThemeProvider>
        <PaletteProbe />
      </ThemeProvider>,
    )
    fireEvent.click(screen.getByText('go cvd'))
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-palette')).toBe('cvd')
    })
    expect(window.localStorage.getItem('firewatch.palette')).toBe('cvd')
  })

  it('restores a stored cvd palette on mount', async () => {
    window.localStorage.setItem('firewatch.palette', 'cvd')
    render(
      <ThemeProvider>
        <PaletteProbe />
      </ThemeProvider>,
    )
    await waitFor(() => {
      expect(document.documentElement.getAttribute('data-palette')).toBe('cvd')
    })
    expect(screen.getByTestId('palette-value').textContent).toBe('cvd')
  })
})
