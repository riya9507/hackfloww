import { NextRequest, NextResponse } from 'next/server'
import { registrationSchema } from '@/lib/validation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { ApiError, handleRouteError, requireUser } from '@/lib/server/api'
import type { EventRecord } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const user = await requireUser()
    const admin = createSupabaseAdminClient()
    const { data, error } = await admin
      .from('registrations')
      .select('*, event:events(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ registrations: data ?? [] })
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    const body = await request.json().catch(() => null)
    const parsed = registrationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid registration details.', code: 'VALIDATION' },
        { status: 400 },
      )
    }

    const input = parsed.data
    const admin = createSupabaseAdminClient()

    const { data: eventData, error: eventError } = await admin
      .from('events')
      .select('*')
      .eq('id', input.event_id)
      .eq('status', 'published')
      .maybeSingle()

    if (eventError) throw eventError
    if (!eventData) throw new ApiError('Event not found.', 404, 'EVENT_NOT_FOUND')

    const event = eventData as EventRecord

    if (new Date(event.registration_deadline).getTime() <= Date.now()) {
      throw new ApiError('Registration for this event has closed.', 400, 'REGISTRATION_CLOSED')
    }

    const { count, error: countError } = await admin
      .from('registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', event.id)
      .eq('status', 'confirmed')

    if (countError) throw countError
    if ((count ?? 0) >= event.capacity) {
      throw new ApiError('This event is full.', 409, 'EVENT_FULL')
    }

    const { data: existing, error: existingError } = await admin
      .from('registrations')
      .select('id')
      .eq('user_id', user.id)
      .eq('event_id', event.id)
      .maybeSingle()

    if (existingError) throw existingError
    if (existing) {
      throw new ApiError('You are already registered for this event.', 409, 'DUPLICATE_REGISTRATION')
    }

    const skills = Array.from(new Set(input.skills.map((skill) => skill.trim()).filter(Boolean))).slice(0, 12)

    const { data: registration, error: insertError } = await admin
      .from('registrations')
      .insert({
        user_id: user.id,
        event_id: event.id,
        full_name: input.full_name,
        email: input.email,
        phone: input.phone,
        college: input.college,
        year_of_study: input.year_of_study,
        skills,
        experience_level: input.experience_level,
        status: 'confirmed',
      })
      .select('*, event:events(*)')
      .single()

    if (insertError) {
      if (insertError.code === '23505') {
        throw new ApiError('You are already registered for this event.', 409, 'DUPLICATE_REGISTRATION')
      }
      throw insertError
    }

    return NextResponse.json({ registration }, { status: 201 })
  } catch (error) {
    return handleRouteError(error)
  }
}