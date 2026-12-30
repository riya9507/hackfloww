import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, handleRpcError, requireUser } from '@/lib/server/api'

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser()
    const { id } = await params
    const admin = createSupabaseAdminClient()
    const { data, error } = await admin.rpc('regenerate_invite_code', {
      p_actor_id: user.id,
      p_team_id: id,
    })

    if (error) return handleRpcError(error)
    return NextResponse.json({ invite_code: data })
  } catch (error) {
    return handleRouteError(error)
  }
}