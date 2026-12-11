/**
 * Vite entry point — replaces the CRA-style index.tsx.
 *
 * Three providers wrap the whole app here (outermost first):
 *   1. BrowserRouter — gives React Router access to the URL
 *   2. AuthProvider — fetches the current user on mount and exposes
 *      login / logout to every component via useAuth()
 *
 * Keeping the providers at the root means every route, including
 * ProtectedRoute, can read auth state without prop drilling.
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import App from '@/App'
import '@fontsource/public-sans/latin-400.css'
import '@fontsource/public-sans/latin-500.css'
import '@fontsource/public-sans/latin-600.css'
import '@fontsource/public-sans/latin-700.css'
import '@fontsource/barlow-semi-condensed/latin-500.css'
import '@fontsource/barlow-semi-condensed/latin-600.css'
import '@/index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
)
