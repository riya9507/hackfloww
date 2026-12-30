import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { enrichEvent, getRegistrationCounts, getTeamCounts } from '@/lib/server/events'
import { handleRouteError } from '@/lib/server/api'
import type { EventRecord } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const admin = createSupabaseAdminClient()
    const { data, error } = await admin
      .from('events')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()

    if (error) throw error
    if (!data) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 })
    }

    const event = data as EventRecord
    const [registrationCounts, teamCounts] = await Promise.all([
      getRegistrationCounts(admin, [event.id]),
      getTeamCounts(admin, [event.id]),
    ])

    return NextResponse.json({
      event: enrichEvent(event, registrationCounts.get(event.id) ?? 0, teamCounts.get(event.id) ?? 0),
    })
  } catch (error) {
    return handleRouteError(error)
  }
}