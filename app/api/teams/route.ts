import { NextRequest, NextResponse } from 'next/server'
import { teamCreateSchema } from '@/lib/validation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, handleRpcError, requireUser } from '@/lib/server/api'
import { getTeamsForUser } from '@/lib/server/teams'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const user = await requireUser()
    const admin = createSupabaseAdminClient()
    const teams = await getTeamsForUser(admin, user.id)
    return NextResponse.json({ teams })
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    const body = await request.json().catch(() => null)
    const parsed = teamCreateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid team details.', code: 'VALIDATION' },
        { status: 400 },
      )
    }

    const admin = createSupabaseAdminClient()
    const { data, error } = await admin.rpc('create_team', {
      p_user_id: user.id,
      p_event_id: parsed.data.event_id,
      p_name: parsed.data.name,
      p_description: parsed.data.description,
    })

    if (error) return handleRpcError(error)

    const team = Array.isArray(data) ? data[0] : data
    return NextResponse.json({ team }, { status: 201 })
  } catch (error) {
    return handleRouteError(error)
  }
}