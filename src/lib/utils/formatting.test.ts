import { describe, it, expect } from 'vitest'
import {
  formatDate,
  formatRelativeTime,
  formatDuration,
  formatScore,
  formatFileSize,
  scoreToColor,
  scoreToLabel,
} from './formatting'

describe('formatDate', () => {
  it('formats a Date object', () => {
    const date = new Date('2026-06-07T00:00:00Z')
    const result = formatDate(date, 'en-US')
    expect(result).toContain('2026')
  })

  it('formats an ISO string', () => {
    const result = formatDate('2026-01-15T00:00:00Z', 'en-US')
    expect(result).toContain('2026')
  })
})

describe('formatRelativeTime', () => {
  it('returns "just now" for recent dates', () => {
    const now = new Date()
    expect(formatRelativeTime(now)).toBe('just now')
  })

  it('returns minutes ago for dates within an hour', () => {
    const date = new Date(Date.now() - 5 * 60 * 1000)
    expect(formatRelativeTime(date)).toBe('5 min ago')
  })

  it('returns hours ago for dates within a day', () => {
    const date = new Date(Date.now() - 3 * 60 * 60 * 1000)
    expect(formatRelativeTime(date)).toBe('3h ago')
  })

  it('returns days ago for dates within a week', () => {
    const date = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    expect(formatRelativeTime(date)).toBe('2d ago')
  })

  it('returns formatted date string for dates older than a week', () => {
    const date = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
    expect(formatRelativeTime(date)).toBe(formatDate(date))
  })
})

describe('formatDuration', () => {
  it('formats zero seconds', () => {
    expect(formatDuration(0)).toBe('00:00')
  })

  it('formats seconds under a minute', () => {
    expect(formatDuration(42)).toBe('00:42')
  })

  it('formats minutes and seconds', () => {
    expect(formatDuration(90)).toBe('01:30')
  })

  it('formats over an hour (mm:ss)', () => {
    expect(formatDuration(3661)).toBe('61:01')
  })
})

describe('formatScore', () => {
  it('rounds and formats score', () => {
    expect(formatScore(78.6)).toBe('79%')
  })

  it('handles 0', () => {
    expect(formatScore(0)).toBe('0%')
  })

  it('handles 100', () => {
    expect(formatScore(100)).toBe('100%')
  })
})

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(512)).toBe('512 B')
  })

  it('formats kilobytes', () => {
    expect(formatFileSize(2048)).toBe('2.0 KB')
  })

  it('formats megabytes', () => {
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.0 MB')
  })
})

describe('scoreToColor', () => {
  it('returns emerald for score >= 71', () => {
    expect(scoreToColor(85)).toBe('text-emerald-400')
    expect(scoreToColor(71)).toBe('text-emerald-400')
  })

  it('returns amber for score 41-70', () => {
    expect(scoreToColor(60)).toBe('text-amber-400')
    expect(scoreToColor(41)).toBe('text-amber-400')
  })

  it('returns red for score < 41', () => {
    expect(scoreToColor(40)).toBe('text-red-400')
    expect(scoreToColor(0)).toBe('text-red-400')
  })
})

describe('scoreToLabel', () => {
  it('returns Excellent for score >= 71', () => {
    expect(scoreToLabel(80)).toBe('Excellent')
  })

  it('returns Good for score 41-70', () => {
    expect(scoreToLabel(55)).toBe('Good')
  })

  it('returns Needs Work for score 20-40', () => {
    expect(scoreToLabel(30)).toBe('Needs Work')
  })

  it('returns Poor for score < 20', () => {
    expect(scoreToLabel(10)).toBe('Poor')
    expect(scoreToLabel(0)).toBe('Poor')
  })
})
