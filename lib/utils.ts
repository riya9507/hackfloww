export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

const DATE_OPTS: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
}

export function formatDate(value: string, options: Intl.DateTimeFormatOptions = DATE_OPTS) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', options).format(date)
}

export function formatDateRange(start: string, end: string) {
  const startDate = new Date(start)
  const endDate = new Date(end)
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return '—'
  const sameMonth =
    startDate.getUTCMonth() === endDate.getUTCMonth() &&
    startDate.getUTCFullYear() === endDate.getUTCFullYear()
  if (sameMonth) {
    const startLabel = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(startDate)
    const endLabel = new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(endDate)
    return `${startLabel}–${endLabel}`
  }
  return `${formatDate(start, { month: 'short', day: 'numeric', timeZone: 'UTC' })} – ${formatDate(end)}`
}

export function formatDeadline(value: string) {
  return formatDate(value, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export function daysUntil(value: string) {
  const diff = new Date(value).getTime() - Date.now()
  return Math.ceil(diff / 86_400_000)
}

export function getInitials(name?: string | null) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'H'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function sanitizeNextPath(next: string | null | undefined, fallback = '/dashboard') {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback
  return next
}

export function modeLabel(mode: string) {
  if (mode === 'online') return 'Online'
  if (mode === 'offline') return 'In person'
  if (mode === 'hybrid') return 'Hybrid'
  return mode
}

export function experienceLabel(level: string) {
  if (level === 'beginner') return 'Beginner'
  if (level === 'intermediate') return 'Intermediate'
  if (level === 'advanced') return 'Advanced'
  return level
}

export function yearOptions() {
  return ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate', 'Other']
}