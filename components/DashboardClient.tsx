'use client'

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  UsersRound,
} from 'lucide-react'
import { TeamModal } from '@/components/TeamModal'
import { apiRequest } from '@/lib/client-api'
import type { EventRecord, MeResponse, RegistrationRecord, TeamRecord } from '@/lib/types'
import { cn, formatDateRange, formatDeadline } from '@/lib/utils'

type ToastState = { type: 'success' | 'error'; message: string } | null

function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-hidden="true">
      <div className="stats-grid">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="card stat-card" key={index}>
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line medium" />
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <div className="dashboard-main">
          <div className="card dashboard-section">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
          </div>
          <div className="card dashboard-section">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
          </div>
        </div>
        <div className="dashboard-side">
          <div className="card side-card">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function DashboardClient() {
  const router = useRouter()
  const [me, setMe] = useState<MeResponse | null>(null)
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [teams, setTeams] = useState<TeamRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null)
  const [createEventId, setCreateEventId] = useState('')
  const [teamName, setTeamName] = useState('')
  const [teamDescription, setTeamDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const refreshData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true)
      try {
        const [meData, registrationData, teamData] = await Promise.all([
          apiRequest<MeResponse>('/api/me'),
          apiRequest<{ registrations: RegistrationRecord[] }>('/api/registrations'),
          apiRequest<{ teams: TeamRecord[] }>('/api/teams'),
        ])
        setMe(meData)
        setRegistrations(registrationData.registrations)
        setTeams(teamData.teams)
        setError('')
      } catch (err) {
        const status = (err as { status?: number }).status
        if (status === 401) {
          router.replace('/login?next=/dashboard')
          return
        }
        setError(err instanceof Error ? err.message : 'Could not load your dashboard.')
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [router],
  )

  useEffect(() => {
    void refreshData()
  }, [refreshData])

  const eligibleEvents = useMemo(() => {
    const now = Date.now()
    return registrations
      .filter(
        (registration) =>
          registration.event &&
          new Date(registration.event.registration_deadline).getTime() > now &&
          !teams.some((team) => team.event_id === registration.event_id),
      )
      .map((registration) => registration.event as EventRecord)
  }, [registrations, teams])

  useEffect(() => {
    if (eligibleEvents.length === 0) {
      setCreateEventId('')
      return
    }
    if (!eligibleEvents.some((event) => event.id === createEventId)) {
      setCreateEventId(eligibleEvents[0].id)
    }
  }, [eligibleEvents, createEventId])

  const selectedTeam = useMemo(
    () => teams.find((team) => team.id === selectedTeamId) ?? null,
    [teams, selectedTeamId],
  )

  const nearestDeadline = useMemo(() => {
    const upcoming = registrations
      .map((registration) => registration.event?.registration_deadline)
      .filter((value): value is string => typeof value === 'string' && new Date(value).getTime() > Date.now())
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    return upcoming[0] ?? null
  }, [registrations])

  const firstName = me?.profile.full_name?.trim().split(/\s+/)[0] || 'hacker'

  async function handleCreateTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!createEventId) return
    setCreating(true)
    try {
      const data = await apiRequest<{ team: TeamRecord }>('/api/teams', {
        method: 'POST',
        body: JSON.stringify({
          event_id: createEventId,
          name: teamName,
          description: teamDescription,
        }),
      })
      setTeamName('')
      setTeamDescription('')
      await refreshData(true)
      setSelectedTeamId(data.team.id)
      showToast('success', 'Team created. Share your invite code with teammates.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not create the team.')
    } finally {
      setCreating(false)
    }
  }

  async function handleJoinTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setJoining(true)
    try {
      const data = await apiRequest<{ team: TeamRecord }>('/api/teams/join', {
        method: 'POST',
        body: JSON.stringify({ invite_code: inviteCode }),
      })
      setInviteCode('')
      await refreshData(true)
      setSelectedTeamId(data.team.id)
      showToast('success', `You joined ${data.team.name}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not join the team.')
    } finally {
      setJoining(false)
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      showToast('success', 'Invite code copied.')
    } catch {
      showToast('error', 'Could not copy the code. Select it and copy manually.')
    }
  }

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-head">
          <div>
            <span className="eyebrow">Participant dashboard</span>
            <h1>Loading your workspace…</h1>
            <p>Gathering your registrations and teams.</p>
          </div>
        </div>
        <DashboardSkeleton />
      </div>
    )
  }

  if (!me) {
    return (
      <div className="center-state">
        <span className="empty-icon">
          <AlertCircle size={26} />
        </span>
        <span className="eyebrow">Dashboard unavailable</span>
        <h1>We couldn’t load your account</h1>
        <p>{error || 'Please log in again to access your participant dashboard.'}</p>
        <div className="center-actions">
          <button className="btn btn-primary" onClick={() => void refreshData()}>
            Try again
          </button>
          <Link href="/login?next=/dashboard" className="btn btn-secondary">
            Log in
          </Link>
        </div>
      </div>
    )
  }

  const stats = [
    {
      label: 'Events registered',
      value: registrations.length,
      hint: 'Across all hackathons',
      icon: Ticket,
    },
    {
      label: 'Teams joined',
      value: teams.length,
      hint: 'One team per event',
      icon: Users,
    },
    {
      label: 'Teams you lead',
      value: teams.filter((team) => team.is_leader).length,
      hint: 'Leader controls enabled',
      icon: Crown,
    },
    {
      label: 'Next deadline',
      value: nearestDeadline ? formatDeadline(nearestDeadline) : '—',
      hint: nearestDeadline ? 'Registration closes' : 'No upcoming deadlines',
      icon: Clock,
    },
  ]

  return (
    <div className="dashboard">
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">Participant dashboard</span>
          <h1>Welcome back, {firstName}.</h1>
          <p>Track your registrations, build your team and get hackathon-ready.</p>
        </div>
        <div className="dashboard-head-actions">
          <Link href="/events" className="btn btn-primary">
            <Sparkles size={16} /> Explore events
          </Link>
          <button className="btn btn-secondary" onClick={() => void refreshData(true)}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div className="card stat-card" key={stat.label}>
              <span className="stat-icon">
                <Icon size={19} />
              </span>
              <span className="stat-label">{stat.label}</span>
              <strong className="stat-value">{stat.value}</strong>
              <span className="stat-hint">{stat.hint}</span>
            </div>
          )
        })}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-main">
          <section className="card dashboard-section">
            <div className="section-head compact">
              <div>
                <h2>My registrations</h2>
                <p>Events you’re attending.</p>
              </div>
              <span className="count-pill">{registrations.length}</span>
            </div>

            {registrations.length === 0 ? (
              <div className="empty-mini">
                <span className="empty-icon">
                  <Ticket size={22} />
                </span>
                <h3>No registrations yet</h3>
                <p>Find a hackathon that excites you and save your spot in minutes.</p>
                <Link href="/events" className="btn btn-primary btn-sm">
                  Browse events <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="registration-list">
                {registrations.map((registration) => {
                  const event = registration.event
                  const team = teams.find((item) => item.event_id === registration.event_id)
                  return (
                    <article className="registration-row" key={registration.id}>
                      <div className="registration-main">
                        <div className="registration-event">
                          <span className="badge badge-primary">{event?.theme ?? 'Event'}</span>
                          <h3>{event?.title ?? 'Hackathon'}</h3>
                        </div>
                        <div className="registration-meta">
                          <span>
                            <CalendarDays size={14} />
                            {event ? formatDateRange(event.start_date, event.end_date) : '—'}
                          </span>
                          <span>
                            <CheckCircle2 size={14} />
                            Registered {formatDeadline(registration.created_at)}
                          </span>
                          <span>
                            <Users size={14} />
                            {team ? `Team: ${team.name}` : 'No team yet'}
                          </span>
                        </div>
                      </div>
                      <div className="registration-actions">
                        {team ? (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedTeamId(team.id)}
                          >
                            <Users size={14} /> Open team
                          </button>
                        ) : (
                          <a href="#create-team" className="btn btn-primary btn-sm">
                            <Plus size={14} /> Create team
                          </a>
                        )}
                        {event && (
                          <Link href={`/events/${event.slug}`} className="btn btn-ghost btn-sm">
                            View event <ArrowRight size={14} />
                          </Link>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="card dashboard-section">
            <div className="section-head compact">
              <div>
                <h2>My teams</h2>
                <p>Teams you lead or belong to.</p>
              </div>
              <span className="count-pill">{teams.length}</span>
            </div>

            {teams.length === 0 ? (
              <div className="empty-mini">
                <span className="empty-icon">
                  <UsersRound size={22} />
                </span>
                <h3>No teams yet</h3>
                <p>Create a team for an event you’ve registered for, or join one with an invite code.</p>
              </div>
            ) : (
              <div className="team-grid">
                {teams.map((team) => (
                  <article className="team-card" key={team.id}>
                    <div className="team-card-head">
                      <div>
                        <span className="eyebrow">{team.event?.title ?? 'Team'}</span>
                        <h3>{team.name}</h3>
                      </div>
                      <span className={cn('badge', team.is_leader ? 'badge-primary' : 'badge-muted')}>
                        <Crown size={12} /> {team.is_leader ? 'Leader' : 'Member'}
                      </span>
                    </div>
                    <p className="team-card-desc">{team.description || 'No description yet.'}</p>
                    <div className="team-card-meta">
                      <span>
                        <Users size={14} /> {team.member_count}/{team.max_members} members
                      </span>
                      <span>
                        <CalendarDays size={14} />
                        {team.event ? formatDateRange(team.event.start_date, team.event.end_date) : '—'}
                      </span>
                    </div>
                    <div className="team-card-code">
                      <span>Invite code</span>
                      <code>{team.invite_code}</code>
                      <button
                        className="icon-btn"
                        onClick={() => void handleCopyCode(team.invite_code)}
                        aria-label="Copy invite code"
                      >
                        <Copy size={15} />
                      </button>
                    </div>
                    <button
                      className="btn btn-secondary btn-block btn-sm"
                      onClick={() => setSelectedTeamId(team.id)}
                    >
                      Manage team <ArrowRight size={14} />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="card side-card" id="create-team">
            <div className="side-card-head">
              <span className="icon-badge">
                <Plus size={18} />
              </span>
              <div>
                <h2>Create a team</h2>
                <p>Start a squad for an event you’ve registered for.</p>
              </div>
            </div>

            {eligibleEvents.length === 0 ? (
              <p className="muted-note">
                Register for an open event first, or you’re already in a team for every event you’ve
                joined.
              </p>
            ) : (
              <form className="form-stack" onSubmit={handleCreateTeam}>
                <div className="field">
                  <label className="label" htmlFor="team-event">
                    Event
                  </label>
                  <select
                    id="team-event"
                    className="select"
                    value={createEventId}
                    onChange={(event) => setCreateEventId(event.target.value)}
                    required
                  >
                    {eligibleEvents.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="label" htmlFor="team-name">
                    Team name
                  </label>
                  <input
                    id="team-name"
                    className="input"
                    value={teamName}
                    onChange={(event) => setTeamName(event.target.value)}
                    placeholder="e.g. Night Owls"
                    minLength={3}
                    maxLength={50}
                    required
                  />
                </div>
                <div className="field">
                  <label className="label" htmlFor="team-description">
                    Description <span className="label-optional">optional</span>
                  </label>
                  <textarea
                    id="team-description"
                    className="textarea"
                    value={teamDescription}
                    onChange={(event) => setTeamDescription(event.target.value)}
                    placeholder="What are you building? Who are you looking for?"
                    rows={3}
                    maxLength={300}
                  />
                </div>
                <button className="btn btn-primary btn-block" type="submit" disabled={creating}>
                  {creating ? <Loader2 size={16} className="spin" /> : <Plus size={16} />}
                  {creating ? 'Creating team…' : 'Create team'}
                </button>
              </form>
            )}
          </section>

          <section className="card side-card">
            <div className="side-card-head">
              <span className="icon-badge">
                <UsersRound size={18} />
              </span>
              <div>
                <h2>Join a team</h2>
                <p>Got an invite code? Jump into your team.</p>
              </div>
            </div>
            <form className="form-stack" onSubmit={handleJoinTeam}>
              <div className="field">
                <label className="label" htmlFor="invite-code">
                  Invite code
                </label>
                <input
                  id="invite-code"
                  className="input code-input"
                  value={inviteCode}
                  onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
                  placeholder="e.g. A1B2C3D4"
                  minLength={4}
                  maxLength={12}
                  required
                />
              </div>
              <button className="btn btn-secondary btn-block" type="submit" disabled={joining}>
                {joining ? <Loader2 size={16} className="spin" /> : <KeyRound size={16} />}
                {joining ? 'Joining team…' : 'Join team'}
              </button>
            </form>
          </section>

          <section className="card side-card tip-card">
            <span className="icon-badge">
              <ShieldCheck size={18} />
            </span>
            <div>
              <h3>Your data is protected</h3>
              <p>
                Only you can see your registrations. Team changes are limited to team leaders and
                members.
              </p>
            </div>
          </section>
        </aside>
      </div>

      {selectedTeam && (
        <TeamModal
          team={selectedTeam}
          currentUserId={me.user.id}
          onClose={() => setSelectedTeamId(null)}
          onChanged={() => refreshData(true)}
          onToast={showToast}
        />
      )}

      {toast && (
        <div
          className={cn('toast', toast.type === 'error' ? 'toast-error' : 'toast-success')}
          role="status"
        >
          {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}