import type { Metadata } from 'next'
import { EventsExplorer } from '@/components/EventsExplorer'

export const metadata: Metadata = {
  title: 'Explore hackathons',
  description: 'Browse upcoming hackathons, filter by mode and save your spot.',
}

export default function EventsPage() {
  return (
    <div className="events-page">
      <div className="container">
        <div className="page-head">
          <span className="eyebrow">Discover</span>
          <h1>Find your next hackathon</h1>
          <p>
            Curated events for builders at every level. Filter by mode, search by theme and register
            in minutes.
          </p>
        </div>
        <EventsExplorer />
      </div>
    </div>
  )
}