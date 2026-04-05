import { formatDistanceToNow, format } from 'date-fns'

export function wordCount(text: string): number {
  const trimmed = text.trim()
  if (trimmed === '') return 0
  // Strip common markdown syntax tokens that aren't words:
  // headings (#), bold/italic markers (**, __, *, _), inline code (`), links, images
  const stripped = trimmed
    .replace(/^#+\s*/gm, '')           // headings
    .replace(/[*_]{1,3}(\S+)[*_]{1,3}/g, '$1') // bold/italic wrapping non-space content
    .replace(/`[^`]*`/g, (m) => m.slice(1, -1)) // inline code — keep content
    .replace(/!\[.*?\]\(.*?\)/g, '')    // images
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1') // links — keep label
  return stripped.trim().split(/\s+/).filter(Boolean).length
}

export function readingTime(words: number): string {
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatRelativeDate(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
}

export function formatDate(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d, yyyy')
}
