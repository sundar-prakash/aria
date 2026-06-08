/**
 * Formats a Date or ISO string into a human-readable date string.
 *
 * @param date - Date object or ISO string
 * @param locale - Locale string (default: 'en-IN')
 * @returns Formatted date string like "7 Jun 2026"
 */
export function formatDate(date: Date | string, locale = 'en-IN'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * Formats a Date or ISO string as relative time (e.g. "2 days ago").
 *
 * @param date - Date object or ISO string
 * @returns Relative time string
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(d)
}

/**
 * Formats seconds into mm:ss string.
 *
 * @param seconds - Total seconds
 * @returns Formatted duration like "05:42"
 */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/**
 * Formats a score (0–100) as a percentage string.
 *
 * @param score - Number between 0 and 100
 * @returns Formatted string like "78%"
 */
export function formatScore(score: number): string {
  return `${Math.round(score)}%`
}

/**
 * Formats file size bytes into a human-readable string.
 *
 * @param bytes - File size in bytes
 * @returns Formatted string like "2.4 MB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Returns a score color class based on numeric value.
 *
 * @param score - Score 0–100
 * @returns Tailwind color class
 */
export function scoreToColor(score: number): 'text-red-400' | 'text-amber-400' | 'text-emerald-400' {
  if (score >= 71) return 'text-emerald-400'
  if (score >= 41) return 'text-amber-400'
  return 'text-red-400'
}

/**
 * Returns a score label based on numeric value.
 *
 * @param score - Score 0–100
 * @returns Label string
 */
export function scoreToLabel(score: number): 'Excellent' | 'Good' | 'Needs Work' | 'Poor' {
  if (score >= 71) return 'Excellent'
  if (score >= 41) return 'Good'
  if (score >= 20) return 'Needs Work'
  return 'Poor'
}
