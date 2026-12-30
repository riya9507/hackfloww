'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarX2, RefreshCw, Search } from 'lucide-react'
import { EventCard } from '@/components/EventCard'
import { apiRequest } from '@/lib/client-api'
import type { EventRecord } from '@/lib/types'

function SkeletonCard() {
  return (
    <div className="event-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-line short" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line medium" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line short" />
    </div>
  )
}

export function EventsExplorer() {
  const [events, setEvents] = useState<EventRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [mode, setMode] = useState('all')
  const [onlyOpen, setOnlyOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiRequest<{ events: EventRecord[] }>('/api/events')
      setEvents(data.events)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return events.filter((event) => {
      const matchesQuery =
        !q ||
        [event.title, event.tagline, event.theme, event.description, event.location].some((value) =>
          value?.toLowerCase().includes(q),
        )
      const matchesMode = mode === 'all' || event.mode === mode
      const matchesOpen = !onlyOpen || event.registration_open
      return matchesQuery && matchesMode && matchesOpen
    })
  }, [events, query, mode, onlyOpen])

  return (
    <div className="events-explorer">
      <div className="filter-bar card">
        <div className="search-box">
          <Search size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search events, themes or cities…"
            aria-label="Search events"
          />
        </div>
        <div className="filter-actions">
          <select
            className="select select-compact"
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            aria-label="Filter by event mode"
          >
            <option value="all">All modes</option>
            <option value="online">Online</option>
            <option value="offline">In person</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={(event) => setOnlyOpen(event.target.checked)}
            />
            <span>Open only</span>
          </label>
          <button className="btn btn-ghost btn-sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : undefined} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="events-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : error ? (
        <div className="empty-state card">
          <span className="empty-icon">
            <CalendarX2 size={24} />
          </span>
          <h2>Events could not be loaded</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => void load()}>
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card">
          <span className="empty-icon">
            <CalendarX2 size={24} />
          </span>
          <h2>No events match your filters</h2>
          <p>Try a different search term or clear the filters to see every hackathon.</p>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setQuery('')
              setMode('all')
              setOnlyOpen(false)
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="results-count">
            Showing <strong>{filtered.length}</strong> of {events.length} events
          </p>
          <div className="events-grid">
            {filtered.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}