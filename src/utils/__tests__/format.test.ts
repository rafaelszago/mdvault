import { describe, expect, it } from 'vitest'
import { formatFileSize, formatRelativeDate, readingTime, wordCount } from '../format'

describe('wordCount', () => {
  it('counts words in plain text', () => {
    expect(wordCount('hello world foo bar')).toBe(4)
  })
  it('returns 0 for empty string', () => {
    expect(wordCount('')).toBe(0)
  })
  it('handles markdown syntax', () => {
    expect(wordCount('# Hello World\n\nThis is a **bold** paragraph.')).toBe(7)
  })
})

describe('readingTime', () => {
  it('returns 1 min for short text', () => {
    expect(readingTime(100)).toBe('1 min read')
  })
  it('calculates based on 200 wpm', () => {
    expect(readingTime(600)).toBe('3 min read')
  })
})

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(500)).toBe('500 B')
  })
  it('formats kilobytes', () => {
    expect(formatFileSize(1536)).toBe('1.5 KB')
  })
  it('formats megabytes', () => {
    expect(formatFileSize(2621440)).toBe('2.5 MB')
  })
})

describe('formatRelativeDate', () => {
  it('returns a string', () => {
    const result = formatRelativeDate(Date.now() - 3600000)
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })
})
