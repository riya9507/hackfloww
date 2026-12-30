import type { Metadata } from 'next'
import { DashboardClient } from '@/components/DashboardClient'

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Manage your hackathon registrations and teams.',
}

export default function DashboardPage() {
  return (
    <div className="container">
      <DashboardClient />
    </div>
  )
}