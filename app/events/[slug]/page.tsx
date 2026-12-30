import type { Metadata } from 'next'
import { EventDetailClient } from '@/components/EventDetailClient'

export const metadata: Metadata = {
  title: 'Hackathon details',
  description: 'View hackathon details, register and start building your team.',
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return (
    <div className="container">
      <EventDetailClient slug={slug} />
    </div>
  )
}