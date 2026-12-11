/**
 * Persistent shell layout rendered for every authenticated page.
 *
 * Structure:
 *   <div class="flex min-h-screen">
 *     <aside>  sidebar: logo, nav links, user info, sign-out
 *     <main>   page content via <Outlet />
 *
 * NavLink from React Router applies an active class automatically when
 * the current URL matches the link's `to` prop, so we get highlighted
 * nav items with no manual tracking.
 *
 * The sidebar is resizable (drag the right edge) and collapsible (chevron
 * button in the brand row). Width and collapsed state persist in
 * localStorage under the key "firewatch.sidebar.main".
 */
import { Outlet, NavLink, useNavigate, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard,
  Activity,
  ShieldCheck,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useResizableSidebar } from '@/lib/useResizableSidebar'
import { cn } from '@/lib/utils'
import NotificationBell from '@/components/layout/NotificationBell'
import { BrandMark } from '@/components/layout/BrandMark'

const COLLAPSE_THRESHOLD = 140

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const { width, isCollapsed, toggleCollapsed, startResize } = useResizableSidebar({
    storageKey: 'firewatch.sidebar.main',
    defaultWidth: 256,
    minWidth: 64,
    maxWidth: 384,
  })

  const isNarrow = width < COLLAPSE_THRESHOLD

  const location = useLocation()
  if (user?.must_change_password && !location.pathname.startsWith('/settings/account/password')) {
    return <Navigate to="/settings/account/password" replace />
  }

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const navLinkClass = (isActive: boolean) =>
    cn(
      'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
      isNarrow ? 'justify-center' : 'gap-3',
      isActive
        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
        : 'text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground',
    )

  return (
    <div className="flex h-screen bg-background">
      {/* ---- Sidebar ---- */}
      <aside
        style={{ width }}
        className="border-r bg-sidebar text-sidebar-foreground border-sidebar-border flex flex-col shrink-0 relative"
      >

        {/* Brand */}
        <div
          className={cn(
            'flex items-center px-4 py-5 border-b border-sidebar-border',
            isNarrow ? 'justify-center' : 'gap-2 px-6 justify-between',
          )}
        >
          {isNarrow ? (
            <BrandMark className="h-6 w-6 text-brand" />
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <BrandMark className="h-6 w-6 text-brand shrink-0" />
              <span className="font-semibold text-lg tracking-tight truncate">Firewatch</span>
            </div>
          )}
          {!isNarrow && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 shrink-0 text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
              onClick={toggleCollapsed}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>

        {isNarrow && (
          <div className="flex justify-center py-2 border-b border-sidebar-border">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 flex flex-col">
          <div className="space-y-1">
            <NavLink
              to="/dashboard"
              title={isNarrow ? 'Dashboard' : undefined}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              {!isNarrow && <span>Dashboard</span>}
            </NavLink>

            <NavLink
              to="/analytics"
              title={isNarrow ? 'Risk Velocity' : undefined}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <Activity className="h-4 w-4 shrink-0" />
              {!isNarrow && <span>Risk Velocity</span>}
            </NavLink>

            <NavLink
              to="/risks"
              title={isNarrow ? 'Risk Register' : undefined}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {!isNarrow && <span>Risk Register</span>}
            </NavLink>

            <NavLink
              to="/settings"
              title={isNarrow ? 'Settings' : undefined}
              className={({ isActive }) => navLinkClass(isActive)}
            >
              <Settings className="h-4 w-4 shrink-0" />
              {!isNarrow && <span>Settings</span>}
            </NavLink>
          </div>
        </nav>

        {/* User info + sign out */}
        <div
          className={cn(
            'border-t border-sidebar-border py-4 space-y-1',
            isNarrow ? 'px-2 flex flex-col items-center' : 'px-4',
          )}
        >
          {!isNarrow && (
            <>
              <p className="text-xs text-sidebar-muted truncate">{user?.email}</p>
              <p className="text-xs font-medium capitalize text-sidebar-foreground">
                {user?.role.replace('_', ' ')}
              </p>
            </>
          )}
          <Button
            variant="ghost"
            size={isNarrow ? 'icon' : 'sm'}
            className={cn(
              'text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground',
              isNarrow ? 'mt-0' : 'mt-2 w-full justify-start gap-2',
            )}
            onClick={handleLogout}
            title={isNarrow ? 'Sign out' : undefined}
            aria-label={isNarrow ? 'Sign out' : undefined}
          >
            <LogOut className="h-4 w-4" />
            {!isNarrow && 'Sign out'}
          </Button>
        </div>

        {/* Drag handle */}
        <div
          onMouseDown={startResize}
          className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-sidebar-border"
          aria-hidden="true"
        />
      </aside>

      {/* ---- Page content ---- */}
      <main className="flex-1 overflow-y-auto flex flex-col">
        <div className="flex justify-end items-center px-6 py-2 shrink-0">
          <NotificationBell />
        </div>
        <div className="px-8 py-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
