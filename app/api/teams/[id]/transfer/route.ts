import { NextRequest, NextResponse } from 'next/server'
import { transferSchema } from '@/lib/validation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, handleRpcError, requireUser } from '@/lib/server/api'

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser()
    const { id } = await params
    const body = await request.json().catch(() => null)
    const parsed = transferSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Choose a valid member.', code: 'VALIDATION' },
        { status: 400 },
      )
    }

    const admin = createSupabaseAdminClient()
    const { error } = await admin.rpc('transfer_leadership', {
      p_actor_id: user.id,
      p_team_id: id,
      p_new_leader_id: parsed.data.user_id,
    })

    if (error) return handleRpcError(error)
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleRouteError(error)
  }
}