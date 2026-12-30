import { NextRequest, NextResponse } from 'next/server'
import { joinTeamSchema } from '@/lib/validation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, handleRpcError, requireUser } from '@/lib/server/api'

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser()
    const body = await request.json().catch(() => null)
    const parsed = joinTeamSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Enter a valid invite code.', code: 'VALIDATION' },
        { status: 400 },
      )
    }

    const admin = createSupabaseAdminClient()
    const { data, error } = await admin.rpc('join_team', {
      p_user_id: user.id,
      p_invite_code: parsed.data.invite_code,
    })

    if (error) return handleRpcError(error)

    const team = Array.isArray(data) ? data[0] : data
    return NextResponse.json({ team })
  } catch (error) {
    return handleRouteError(error)
  }
}