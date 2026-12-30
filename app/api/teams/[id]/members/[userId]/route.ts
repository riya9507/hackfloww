import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, handleRpcError, requireUser } from '@/lib/server/api'

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> },
) {
  try {
    const user = await requireUser()
    const { id, userId } = await params
    const admin = createSupabaseAdminClient()

    const { error } =
      userId === user.id
        ? await admin.rpc('leave_team', { p_user_id: user.id, p_team_id: id })
        : await admin.rpc('remove_team_member', {
            p_actor_id: user.id,
            p_team_id: id,
            p_member_id: userId,
          })

    if (error) return handleRpcError(error)
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleRouteError(error)
  }
}