'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { EventCard } from '@/components/EventCard'
import { apiRequest } from '@/lib/client-api'
import type { EventRecord } from '@/lib/types'

export function FeaturedEvents() {
  const [events, setEvents] = useState<EventRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    apiRequest<{ events: EventRecord[] }>('/api/events?limit=3')
      .then((data) => {
        if (active) setEvents(data.events)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (failed) return null

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Upcoming opportunities</span>
            <h2>Hackathons worth clearing your calendar for</h2>
          </div>
          <Link href="/events" className="btn btn-secondary btn-sm">
            View all events <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="events-grid">
            {Array.from({ length: 3 }).map((_, index) => (
              <div className="event-card skeleton-card" key={index} aria-hidden="true">
                <div className="skeleton skeleton-line short" />
                <div className="skeleton skeleton-line" />
                <div className="skeleton skeleton-line medium" />
                <div className="skeleton skeleton-line" />
              </div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="events-grid">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}