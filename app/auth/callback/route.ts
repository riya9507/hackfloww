import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { sanitizeNextPath } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const next = sanitizeNextPath(searchParams.get('next'))

  try {
    const supabase = await createSupabaseServerClient()

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code)
      if (!error) return NextResponse.redirect(`${origin}${next}`)
    }

    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: type as 'signup' | 'invite' | 'magiclink' | 'recovery' | 'email_change' | 'email',
      })
      if (!error) return NextResponse.redirect(`${origin}${next}`)
    }
  } catch (error) {
    console.error('[auth/callback]', error)
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent('Could not verify your email link. Please try again.')}`,
  )
}