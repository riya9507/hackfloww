'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { LayoutDashboard, LogIn, LogOut, Menu, UserPlus, X, Zap } from 'lucide-react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { cn, getInitials } from '@/lib/utils'

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return
      setUser(data.user ?? null)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) || user?.email?.split('@')[0] || 'Account'

  async function handleLogout() {
    setLoggingOut(true)
    try {
      const supabase = getSupabaseBrowserClient()
      if (supabase) await supabase.auth.signOut()
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // The server route still clears cookies when it is reachable.
    } finally {
      setUser(null)
      setLoggingOut(false)
      setMobileOpen(false)
      router.push('/')
      router.refresh()
    }
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand" aria-label="HackFlow home">
          <span className="brand-mark">
            <Zap size={18} strokeWidth={2.5} />
          </span>
          <span>HackFlow</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link href="/events" className={cn('nav-link', pathname.startsWith('/events') && 'active')}>
            Explore events
          </Link>
          <Link href="/#how-it-works" className="nav-link">
            How it works
          </Link>
          {user && (
            <Link href="/dashboard" className={cn('nav-link', pathname.startsWith('/dashboard') && 'active')}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          {loading ? (
            <div className="nav-skeleton" aria-hidden="true" />
          ) : user ? (
            <>
              <Link href="/dashboard" className="user-chip">
                <span className="avatar avatar-sm">{getInitials(displayName)}</span>
                <span className="user-chip-name">{displayName}</span>
              </Link>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout} disabled={loggingOut}>
                <LogOut size={15} />
                <span className="hide-sm">{loggingOut ? 'Signing out…' : 'Log out'}</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                <LogIn size={15} />
                Log in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                <UserPlus size={15} />
                Sign up free
              </Link>
            </>
          )}
        </div>

        <button
          className="mobile-toggle"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mobile-menu">
          <div className="container mobile-menu-inner">
            <Link href="/events" className="mobile-link">
              Explore events
            </Link>
            <Link href="/#how-it-works" className="mobile-link">
              How it works
            </Link>
            {user ? (
              <>
                <Link href="/dashboard" className="mobile-link">
                  <LayoutDashboard size={16} /> Dashboard
                </Link>
                <button className="btn btn-secondary btn-block" onClick={handleLogout} disabled={loggingOut}>
                  <LogOut size={16} /> {loggingOut ? 'Signing out…' : 'Log out'}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-secondary btn-block">
                  <LogIn size={16} /> Log in
                </Link>
                <Link href="/signup" className="btn btn-primary btn-block">
                  <UserPlus size={16} /> Sign up free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}