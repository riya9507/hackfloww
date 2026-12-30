import { NextRequest, NextResponse } from 'next/server'
import { teamUpdateSchema } from '@/lib/validation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, handleRpcError, requireUser } from '@/lib/server/api'
import { getTeamForUser } from '@/lib/server/teams'

export const dynamic = 'force-dynamic'

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser()
    const { id } = await params
    const admin = createSupabaseAdminClient()
    const team = await getTeamForUser(admin, id, user.id)

    if (!team) {
      return NextResponse.json({ error: 'Team not found or you do not have access.' }, { status: 404 })
    }

    return NextResponse.json({ team })
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser()
    const { id } = await params
    const body = await request.json().catch(() => null)
    const parsed = teamUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid team details.', code: 'VALIDATION' },
        { status: 400 },
      )
    }

    const admin = createSupabaseAdminClient()
    const { data, error } = await admin.rpc('update_team', {
      p_actor_id: user.id,
      p_team_id: id,
      p_name: parsed.data.name,
      p_description: parsed.data.description,
    })

    if (error) return handleRpcError(error)

    const team = Array.isArray(data) ? data[0] : data
    return NextResponse.json({ team })
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser()
    const { id } = await params
    const admin = createSupabaseAdminClient()
    const { error } = await admin.rpc('delete_team', {
      p_actor_id: user.id,
      p_team_id: id,
    })

    if (error) return handleRpcError(error)
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleRouteError(error)
  }
}