import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { handleRouteError } from '@/lib/server/api'

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleRouteError(error)
  }
}