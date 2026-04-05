import { useTagStore } from '@/stores/tagStore'
import type { Tag } from '@/types'

export function useFileTags(path: string): Tag[] {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  return (fileTags[path] ?? []).map((id) => tags[id]).filter(Boolean)
}

export function useAllTags(): Tag[] {
  const tags = useTagStore((s) => s.tags)
  return Object.values(tags)
}
