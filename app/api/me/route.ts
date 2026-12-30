import { NextResponse } from 'next/server'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { handleRouteError, requireUser } from '@/lib/server/api'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const user = await requireUser()
    const admin = createSupabaseAdminClient()

    let { data: profile, error } = await admin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    if (error) throw error

    if (!profile) {
      const fallbackName =
        (user.user_metadata?.full_name as string | undefined) ||
        user.email?.split('@')[0] ||
        'Participant'
      const { data: created, error: createError } = await admin
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: fallbackName,
          email: user.email ?? '',
          college: (user.user_metadata?.college as string | undefined) ?? '',
        })
        .select('*')
        .single()

      if (createError) throw createError
      profile = created
    }

    return NextResponse.json({
      user: { id: user.id, email: user.email ?? null },
      profile,
    })
  } catch (error) {
    return handleRouteError(error)
  }
}