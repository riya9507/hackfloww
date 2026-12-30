export type ApiRequestError = Error & { status?: number; code?: string }

export async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(url, {
    ...options,
    headers,
    cache: 'no-store',
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(payload?.error || 'Request failed. Please try again.') as ApiRequestError
    error.status = response.status
    error.code = payload?.code
    throw error
  }

  return payload as T
}