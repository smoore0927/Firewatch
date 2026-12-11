// Applies the `dark` class to <html> before first paint, so there's no
// flash of the wrong theme. Must stay a same-origin file (CSP blocks inline
// scripts) and must read the same localStorage key as ThemeContext.tsx.
(function () {
  var STORAGE_KEY = 'firewatch.theme'
  var PALETTE_STORAGE_KEY = 'firewatch.palette'
  var STYLE_STORAGE_KEY = 'firewatch.style'
  try {
    var stored = window.localStorage.getItem(STORAGE_KEY)
    var dark
    if (stored === 'dark') {
      dark = true
    } else if (stored === 'system') {
      dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    } else {
      // Missing, invalid, or explicitly 'light' -- light is the default theme.
      dark = false
    }
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  } catch (e) {
    document.documentElement.classList.remove('dark')
  }
  try {
    if (window.localStorage.getItem(PALETTE_STORAGE_KEY) === 'cvd') {
      document.documentElement.dataset.palette = 'cvd'
    }
  } catch {
    // Storage may be unavailable in private mode; standard palette is the default.
  }
  try {
    if (window.localStorage.getItem(STYLE_STORAGE_KEY) === 'classic') {
      document.documentElement.dataset.style = 'classic'
    }
  } catch (e) {
    // Storage may be unavailable in private mode; Lookout is the default style.
  }
})()
