'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
  Users,
} from 'lucide-react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { sanitizeNextPath } from '@/lib/utils'

function friendlyAuthError(message: string) {
  if (/invalid login credentials/i.test(message)) return 'Incorrect email or password.'
  if (/user already registered/i.test(message)) {
    return 'An account with this email already exists. Try logging in instead.'
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please confirm your email first. Check your inbox for the confirmation link.'
  }
  if (/password should be at least/i.test(message)) return 'Password must be at least 8 characters.'
  return message
}

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = sanitizeNextPath(searchParams.get('next'))
  const isLogin = mode === 'login'

  const [fullName, setFullName] = useState('')
  const [college, setCollege] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(() => searchParams.get('error') ?? '')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')

    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setError('Supabase is not configured. Add your keys to .env.local and restart the dev server.')
      return
    }

    setLoading(true)
    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (signInError) throw signInError
        router.push(next)
        router.refresh()
        return
      }

      if (fullName.trim().length < 2) throw new Error('Please enter your full name.')
      if (password.length < 8) throw new Error('Password must be at least 8 characters.')

      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || window.location.origin).replace(/\/$/, '')
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            college: college.trim(),
          },
          emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      })

      if (signUpError) throw signUpError

      if (data.session) {
        router.push(next)
        router.refresh()
      } else {
        setMessage(
          'Account created! Check your inbox for a confirmation link, then come back and log in.',
        )
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(friendlyAuthError(raw))
    } finally {
      setLoading(false)
    }
  }

  const switchHref = `${isLogin ? '/signup' : '/login'}?next=${encodeURIComponent(next)}`

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-card-head">
          <span className="eyebrow">{isLogin ? 'Welcome back' : 'Join HackFlow'}</span>
          <h1>{isLogin ? 'Log in to your account' : 'Create your free account'}</h1>
          <p>
            {isLogin
              ? 'Pick up where you left off — your events and teams are waiting.'
              : 'Register for hackathons, create a team and manage everything in one place.'}
          </p>
        </div>

        {message && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}
        {error && (
          <div className="alert alert-danger" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="field">
                <label className="label" htmlFor="full-name">
                  Full name
                </label>
                <div className="input-wrap">
                  <User size={17} />
                  <input
                    id="full-name"
                    className="input input-with-icon"
                    type="text"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Aarav Sharma"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={80}
                  />
                </div>
              </div>
              <div className="field">
                <label className="label" htmlFor="college">
                  College or organization <span className="label-optional">optional</span>
                </label>
                <div className="input-wrap">
                  <GraduationCap size={17} />
                  <input
                    id="college"
                    className="input input-with-icon"
                    type="text"
                    value={college}
                    onChange={(event) => setCollege(event.target.value)}
                    placeholder="Your university or company"
                    autoComplete="organization"
                    maxLength={120}
                  />
                </div>
              </div>
            </>
          )}

          <div className="field">
            <label className="label" htmlFor="email">
              Email address
            </label>
            <div className="input-wrap">
              <Mail size={17} />
              <input
                id="email"
                className="input input-with-icon"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="password">
              Password
            </label>
            <div className="input-wrap">
              <Lock size={17} />
              <input
                id="password"
                className="input input-with-icon input-with-action"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                required
                minLength={isLogin ? 1 : 8}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {!isLogin && <span className="form-hint">Use 8+ characters for a secure password.</span>}
          </div>

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading}>
            {loading ? <Loader2 size={18} className="spin" /> : null}
            {loading ? (isLogin ? 'Logging in…' : 'Creating account…') : isLogin ? 'Log in' : 'Create account'}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <Link href={switchHref}>{isLogin ? 'Sign up free' : 'Log in'}</Link>
        </p>
      </div>

      <aside className="auth-aside">
        <div className="auth-aside-card">
          <span className="badge badge-primary">
            <Sparkles size={13} /> Built for participants
          </span>
          <h2>Everything you need between “I’m interested” and “we shipped it.”</h2>
          <ul className="auth-benefits">
            <li>
              <span className="benefit-icon">
                <Trophy size={17} />
              </span>
              <div>
                <strong>Discover curated hackathons</strong>
                <p>Filter by mode, theme and registration status.</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">
                <Users size={17} />
              </span>
              <div>
                <strong>Build a team in minutes</strong>
                <p>Create a squad or join one with a private invite code.</p>
              </div>
            </li>
            <li>
              <span className="benefit-icon">
                <ShieldCheck size={17} />
              </span>
              <div>
                <strong>Your records stay yours</strong>
                <p>Only you can access your registrations and team controls.</p>
              </div>
            </li>
          </ul>
          <div className="auth-quote">
            <p>“The best hackathon experience starts before the opening ceremony.”</p>
            <span>— The HackFlow team</span>
          </div>
        </div>
      </aside>
    </div>
  )
}