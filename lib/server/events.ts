import type { SupabaseClient } from '@supabase/supabase-js'
import type { EventRecord } from '@/lib/types'

export function enrichEvent(event: EventRecord, registeredCount: number, teamCount = 0): EventRecord {
  const deadlinePassed = new Date(event.registration_deadline).getTime() <= Date.now()
  const full = registeredCount >= event.capacity
  return {
    ...event,
    registered_count: registeredCount,
    spots_left: Math.max(0, event.capacity - registeredCount),
    registration_open: event.status === 'published' && !deadlinePassed && !full,
    team_count: teamCount,
  }
}

export async function getRegistrationCounts(admin: SupabaseClient, eventIds?: string[]) {
  const counts = new Map<string, number>()
  if (eventIds && eventIds.length === 0) return counts

  let query = admin.from('registrations').select('event_id').eq('status', 'confirmed')
  if (eventIds?.length) query = query.in('event_id', eventIds)

  const { data, error } = await query
  if (error) throw error

  for (const row of data ?? []) {
    counts.set(row.event_id, (counts.get(row.event_id) ?? 0) + 1)
  }
  return counts
}

export async function getTeamCounts(admin: SupabaseClient, eventIds?: string[]) {
  const counts = new Map<string, number>()
  if (eventIds && eventIds.length === 0) return counts

  let query = admin.from('teams').select('event_id')
  if (eventIds?.length) query = query.in('event_id', eventIds)

  const { data, error } = await query
  if (error) throw error

  for (const row of data ?? []) {
    counts.set(row.event_id, (counts.get(row.event_id) ?? 0) + 1)
  }
  return counts
}