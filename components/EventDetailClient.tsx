'use client'

import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Globe2,
  Loader2,
  LogIn,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Wifi,
} from 'lucide-react'
import { apiRequest } from '@/lib/client-api'
import type { EventRecord, MeResponse, RegistrationRecord } from '@/lib/types'
import {
  cn,
  daysUntil,
  experienceLabel,
  formatDateRange,
  formatDeadline,
  modeLabel,
  yearOptions,
} from '@/lib/utils'

function ModeIcon({ mode }: { mode: string }) {
  if (mode === 'online') return <Wifi size={16} />
  if (mode === 'offline') return <Building2 size={16} />
  return <Globe2 size={16} />
}

function DetailSkeleton() {
  return (
    <div className="event-detail">
      <div className="skeleton skeleton-line short" />
      <div className="event-detail-grid">
        <div className="event-detail-main">
          <div className="card event-hero">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-line" />
          </div>
          <div className="card event-content">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
          </div>
        </div>
        <div className="card registration-card">
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line medium" />
        </div>
      </div>
    </div>
  )
}

export function EventDetailClient({ slug }: { slug: string }) {
  const router = useRouter()
  const [event, setEvent] = useState<EventRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [me, setMe] = useState<MeResponse | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null)

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    college: '',
    year_of_study: '3rd Year',
    experience_level: 'beginner',
    skills: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const loadEvent = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiRequest<{ event: EventRecord }>(`/api/events/${slug}`)
      setEvent(data.event)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this event.')
    } finally {
      setLoading(false)
    }
  }, [slug])

  const loadAccount = useCallback(async () => {
    try {
      const meData = await apiRequest<MeResponse>('/api/me')
      setMe(meData)
      setForm((previous) => ({
        ...previous,
        full_name: previous.full_name || meData.profile.full_name || '',
        email: previous.email || meData.profile.email || meData.user.email || '',
        college: previous.college || meData.profile.college || '',
      }))

      const registrationData = await apiRequest<{ registrations: RegistrationRecord[] }>(
        '/api/registrations',
      )
      setRegistration(
        registrationData.registrations.find((item) => item.event?.slug === slug) ?? null,
      )
    } catch (err) {
      const status = (err as { status?: number }).status
      if (status === 401) {
        setMe(null)
        setRegistration(null)
      }
    } finally {
      setAuthChecked(true)
    }
  }, [slug])

  useEffect(() => {
    void loadEvent()
  }, [loadEvent])

  useEffect(() => {
    void loadAccount()
  }, [loadAccount])

  async function handleRegister(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    if (!event) return
    setFormError('')
    setSubmitting(true)

    try {
      const skills = form.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)

      const data = await apiRequest<{ registration: RegistrationRecord }>('/api/registrations', {
        method: 'POST',
        body: JSON.stringify({
          event_id: event.id,
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          college: form.college,
          year_of_study: form.year_of_study,
          experience_level: form.experience_level,
          skills,
        }),
      })

      setRegistration(data.registration)
      void loadEvent()
    } catch (err) {
      const status = (err as { status?: number }).status
      if (status === 401) {
        router.push(`/login?next=${encodeURIComponent(`/events/${slug}`)}`)
        return
      }
      setFormError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
      if (status === 409) void loadAccount()
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <DetailSkeleton />

  if (error || !event) {
    return (
      <div className="center-state">
        <span className="empty-icon">
          <AlertCircle size={26} />
        </span>
        <span className="eyebrow">Event unavailable</span>
        <h1>We couldn’t open this hackathon</h1>
        <p>{error || 'The event may have been removed or is not published yet.'}</p>
        <div className="center-actions">
          <button className="btn btn-primary" onClick={() => void loadEvent()}>
            Try again
          </button>
          <Link href="/events" className="btn btn-secondary">
            Browse events
          </Link>
        </div>
      </div>
    )
  }

  const open = event.registration_open ?? false
  const spotsLeft = event.spots_left ?? Math.max(0, event.capacity - (event.registered_count ?? 0))
  const daysLeft = daysUntil(event.registration_deadline)
  const loginHref = `/login?next=${encodeURIComponent(`/events/${slug}`)}`
  const signupHref = `/signup?next=${encodeURIComponent(`/events/${slug}`)}`

  return (
    <div className="event-detail">
      <Link href="/events" className="back-link">
        <ArrowLeft size={16} /> All events
      </Link>

      <div className="event-detail-grid">
        <div className="event-detail-main">
          <section className="card event-hero">
            <div className="event-hero-top">
              <span className="badge badge-primary">{event.theme}</span>
              <span className={cn('badge', open ? 'badge-success' : 'badge-muted')}>
                {open ? 'Registration open' : 'Registration closed'}
              </span>
            </div>
            <h1>{event.title}</h1>
            <p className="event-tagline">{event.tagline}</p>
            <div className="event-hero-meta">
              <span className="meta-item">
                <CalendarDays size={17} />
                {formatDateRange(event.start_date, event.end_date)}
              </span>
              <span className="meta-item">
                <MapPin size={17} />
                {event.location}
              </span>
              <span className="meta-item">
                <ModeIcon mode={event.mode} />
                {modeLabel(event.mode)}
              </span>
            </div>
          </section>

          <section className="card event-content">
            <h2>About this hackathon</h2>
            <p className="pre-line">{event.description}</p>

            <div className="event-facts">
              <div className="fact">
                <span className="fact-icon">
                  <Trophy size={18} />
                </span>
                <div>
                  <span className="fact-label">Prize pool</span>
                  <strong>{event.prize_pool || 'Community glory'}</strong>
                </div>
              </div>
              <div className="fact">
                <span className="fact-icon">
                  <Users size={18} />
                </span>
                <div>
                  <span className="fact-label">Team size</span>
                  <strong>
                    {event.min_team_size}–{event.max_team_size} members
                  </strong>
                </div>
              </div>
              <div className="fact">
                <span className="fact-icon">
                  <Clock size={18} />
                </span>
                <div>
                  <span className="fact-label">Registration closes</span>
                  <strong>{formatDeadline(event.registration_deadline)}</strong>
                </div>
              </div>
              <div className="fact">
                <span className="fact-icon">
                  <Sparkles size={18} />
                </span>
                <div>
                  <span className="fact-label">Teams formed</span>
                  <strong>{event.team_count ?? 0} teams</strong>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="event-detail-side">
          <section className="card registration-card" id="register">
            <div className="registration-card-head">
              <span className="eyebrow">Registration</span>
              <h2>{registration ? 'You’re in!' : 'Save your spot'}</h2>
              <p>
                {registration
                  ? 'Your registration is confirmed. Now go build something great.'
                  : 'Free to join. Takes about two minutes.'}
              </p>
            </div>

            {!authChecked ? (
              <div className="card-loading">
                <Loader2 size={20} className="spin" />
                <span>Checking your account…</span>
              </div>
            ) : registration ? (
              <div className="success-panel">
                <span className="success-icon">
                  <CheckCircle2 size={26} />
                </span>
                <h3>Registration confirmed</h3>
                <p>
                  We’ve saved your spot for <strong>{event.title}</strong>.
                </p>
                <div className="registration-summary">
                  <div className="summary-row">
                    <span>Participant</span>
                    <strong>{registration.full_name}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Email</span>
                    <strong>{registration.email}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Status</span>
                    <span className="badge badge-success">Confirmed</span>
                  </div>
                </div>
                <Link href="/dashboard" className="btn btn-primary btn-block">
                  Go to dashboard <ArrowRight size={16} />
                </Link>
                <Link href="/dashboard" className="btn btn-secondary btn-block">
                  <Users size={16} /> Create or join a team
                </Link>
              </div>
            ) : !me ? (
              <div className="auth-prompt">
                <span className="auth-prompt-icon">
                  <ShieldCheck size={22} />
                </span>
                <h3>Log in to register</h3>
                <p>Create a free account or log in to save your spot and manage your team.</p>
                <Link href={loginHref} className="btn btn-primary btn-block">
                  <LogIn size={16} /> Log in
                </Link>
                <Link href={signupHref} className="btn btn-secondary btn-block">
                  <UserPlus size={16} /> Create free account
                </Link>
              </div>
            ) : !open ? (
              <div className="closed-panel">
                <span className="empty-icon">
                  <Clock size={22} />
                </span>
                <h3>{spotsLeft === 0 ? 'This event is full' : 'Registration is closed'}</h3>
                <p>
                  {spotsLeft === 0
                    ? 'All spots have been claimed. Explore other open hackathons.'
                    : 'The registration deadline for this event has passed.'}
                </p>
                <Link href="/events" className="btn btn-secondary btn-block">
                  Explore other events
                </Link>
              </div>
            ) : (
              <>
                {daysLeft > 0 && (
                  <div className="deadline-note">
                    <Clock size={15} />
                    <span>
                      Closes in <strong>{daysLeft} day{daysLeft === 1 ? '' : 's'}</strong> · {spotsLeft}{' '}
                      spots left
                    </span>
                  </div>
                )}

                {formError && (
                  <div className="alert alert-danger" role="alert">
                    <span>{formError}</span>
                  </div>
                )}

                <form className="form-stack" onSubmit={handleRegister}>
                  <div className="field">
                    <label className="label" htmlFor="reg-name">
                      Full name
                    </label>
                    <input
                      id="reg-name"
                      className="input"
                      value={form.full_name}
                      onChange={(changeEvent) =>
                        setForm({ ...form, full_name: changeEvent.target.value })
                      }
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={80}
                    />
                  </div>

                  <div className="field">
                    <label className="label" htmlFor="reg-email">
                      Contact email
                    </label>
                    <input
                      id="reg-email"
                      className="input"
                      type="email"
                      value={form.email}
                      onChange={(changeEvent) => setForm({ ...form, email: changeEvent.target.value })}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="form-grid form-grid-2">
                    <div className="field">
                      <label className="label" htmlFor="reg-phone">
                        Phone
                      </label>
                      <input
                        id="reg-phone"
                        className="input"
                        type="tel"
                        value={form.phone}
                        onChange={(changeEvent) =>
                          setForm({ ...form, phone: changeEvent.target.value })
                        }
                        placeholder="+91 98765 43210"
                        autoComplete="tel"
                        required
                        minLength={7}
                        maxLength={20}
                      />
                    </div>
                    <div className="field">
                      <label className="label" htmlFor="reg-year">
                        Year of study
                      </label>
                      <select
                        id="reg-year"
                        className="select"
                        value={form.year_of_study}
                        onChange={(changeEvent) =>
                          setForm({ ...form, year_of_study: changeEvent.target.value })
                        }
                      >
                        {yearOptions().map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="field">
                    <label className="label" htmlFor="reg-college">
                      College or organization
                    </label>
                    <input
                      id="reg-college"
                      className="input"
                      value={form.college}
                      onChange={(changeEvent) =>
                        setForm({ ...form, college: changeEvent.target.value })
                      }
                      placeholder="Your university or company"
                      autoComplete="organization"
                      required
                      minLength={2}
                      maxLength={120}
                    />
                  </div>

                  <div className="field">
                    <label className="label" htmlFor="reg-level">
                      Experience level
                    </label>
                    <select
                      id="reg-level"
                      className="select"
                      value={form.experience_level}
                      onChange={(changeEvent) =>
                        setForm({ ...form, experience_level: changeEvent.target.value })
                      }
                    >
                      <option value="beginner">{experienceLabel('beginner')}</option>
                      <option value="intermediate">{experienceLabel('intermediate')}</option>
                      <option value="advanced">{experienceLabel('advanced')}</option>
                    </select>
                  </div>

                  <div className="field">
                    <label className="label" htmlFor="reg-skills">
                      Skills <span className="label-optional">optional</span>
                    </label>
                    <input
                      id="reg-skills"
                      className="input"
                      value={form.skills}
                      onChange={(changeEvent) =>
                        setForm({ ...form, skills: changeEvent.target.value })
                      }
                      placeholder="React, Python, UI/UX, ML"
                    />
                    <span className="form-hint">Separate skills with commas.</span>
                  </div>

                  <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={submitting}>
                    {submitting ? <Loader2 size={18} className="spin" /> : <CheckCircle2 size={18} />}
                    {submitting ? 'Reserving your spot…' : 'Complete registration'}
                  </button>
                  <p className="form-footnote">
                    By registering you agree to receive event updates at the email above.
                  </p>
                </form>
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}