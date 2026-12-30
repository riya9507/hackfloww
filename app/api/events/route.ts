import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { enrichEvent, getRegistrationCounts, getTeamCounts } from '@/lib/server/events'
import { handleRouteError } from '@/lib/server/api'
import type { EventRecord } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const admin = createSupabaseAdminClient()
    const { data, error } = await admin
      .from('events')
      .select('*')
      .eq('status', 'published')
      .order('start_date', { ascending: true })

    if (error) throw error

    const events = (data ?? []) as EventRecord[]
    const ids = events.map((event) => event.id)
    const [registrationCounts, teamCounts] = await Promise.all([
      getRegistrationCounts(admin, ids),
      getTeamCounts(admin, ids),
    ])

    let enriched = events.map((event) =>
      enrichEvent(event, registrationCounts.get(event.id) ?? 0, teamCounts.get(event.id) ?? 0),
    )

    const q = request.nextUrl.searchParams.get('q')?.trim().toLowerCase()
    const mode = request.nextUrl.searchParams.get('mode')?.trim().toLowerCase()

    if (q) {
      enriched = enriched.filter((event) =>
        [event.title, event.tagline, event.theme, event.description, event.location].some((value) =>
          value?.toLowerCase().includes(q),
        ),
      )
    }

    if (mode && ['online', 'offline', 'hybrid'].includes(mode)) {
      enriched = enriched.filter((event) => event.mode === mode)
    }

    const limitParam = Number(request.nextUrl.searchParams.get('limit'))
    if (Number.isFinite(limitParam) && limitParam > 0) {
      enriched = enriched.slice(0, Math.min(limitParam, 50))
    }

    return NextResponse.json({ events: enriched })
  } catch (error) {
    return handleRouteError(error)
  }
}