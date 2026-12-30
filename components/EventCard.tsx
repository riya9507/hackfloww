import Link from 'next/link'
import { ArrowUpRight, Building2, CalendarDays, Globe2, MapPin, Trophy, Users, Wifi } from 'lucide-react'
import type { EventRecord } from '@/lib/types'
import { cn, formatDateRange, modeLabel } from '@/lib/utils'

function ModeIcon({ mode }: { mode: string }) {
  if (mode === 'online') return <Wifi size={14} />
  if (mode === 'offline') return <Building2 size={14} />
  return <Globe2 size={14} />
}

export function EventCard({ event }: { event: EventRecord }) {
  const open = event.registration_open ?? false
  const registered = event.registered_count ?? 0
  const spotsLeft = event.spots_left ?? Math.max(0, event.capacity - registered)
  const fill = Math.min(100, Math.round((registered / event.capacity) * 100))

  return (
    <article className="event-card">
      <div className="event-card-top">
        <span className="badge badge-primary">{event.theme}</span>
        <span className={cn('badge', open ? 'badge-success' : 'badge-muted')}>
          {open ? 'Open' : 'Closed'}
        </span>
      </div>

      <div className="event-card-body">
        <div className="event-card-meta">
          <span>
            <CalendarDays size={14} />
            {formatDateRange(event.start_date, event.end_date)}
          </span>
          <span>
            <MapPin size={14} />
            {event.location}
          </span>
        </div>

        <h3>
          <Link href={`/events/${event.slug}`}>{event.title}</Link>
        </h3>
        <p>{event.tagline}</p>

        <div className="event-card-tags">
          <span className="tag">
            <ModeIcon mode={event.mode} />
            {modeLabel(event.mode)}
          </span>
          <span className="tag">
            <Users size={14} />
            {event.min_team_size}–{event.max_team_size} members
          </span>
          {event.prize_pool && (
            <span className="tag">
              <Trophy size={14} />
              {event.prize_pool}
            </span>
          )}
        </div>
      </div>

      <div className="event-card-footer">
        <div className="event-progress">
          <div className="event-progress-label">
            <span>{registered} registered</span>
            <span>{spotsLeft} spots left</span>
          </div>
          <div className="progress">
            <span style={{ width: `${fill}%` }} />
          </div>
        </div>
        <Link className="event-card-link" href={`/events/${event.slug}`}>
          View event <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  )
}