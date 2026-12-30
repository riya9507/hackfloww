import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status = 400, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export function errorResponse(message: string, status = 400, code?: string) {
  return NextResponse.json({ error: message, code }, { status })
}

export async function requireUser() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new ApiError('You must be signed in to continue.', 401, 'UNAUTHORIZED')
  }

  return user
}

export function handleRouteError(error: unknown) {
  if (error instanceof ApiError) {
    return errorResponse(error.message, error.status, error.code)
  }

  const message = error instanceof Error ? error.message : ''
  if (message.includes('Missing Supabase')) {
    return errorResponse(
      'Server is not configured. Add Supabase environment variables and restart the server.',
      500,
      'CONFIG',
    )
  }

  console.error('[api]', error)
  return errorResponse('Something went wrong. Please try again.', 500)
}

export function handleRpcError(error: { message?: string; code?: string } | null) {
  const code = error?.code
  const message = error?.message || 'Request failed.'

  if (code === '23505') return errorResponse(message, 409, code)
  if (code === 'P0001' || code === '22023' || code === '23514' || code === '23503') {
    return errorResponse(message, 400, code)
  }
  if (code === 'PGRST202') {
    return errorResponse(
      'Database function not found. Run supabase/schema.sql in the Supabase SQL editor.',
      500,
      code,
    )
  }

  console.error('[rpc]', error)
  return errorResponse('Something went wrong. Please try again.', 500)
}