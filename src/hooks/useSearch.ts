import { useCallback, useEffect, useRef, useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { type SearchHit, SearchIndex } from '@/utils/search'

const searchIndex = new SearchIndex()

export function useSearchIndex() {
  return searchIndex
}

export function useSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchHit[]>([])
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const search = useCallback((q: string) => {
    setQuery(q)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const hits = searchIndex.search(q)
      setResults(hits)
    }, 150)
  }, [])

  const commitSearch = useCallback((q: string) => {
    if (q.trim()) setRecentSearches((prev) => [q, ...prev.filter((s) => s !== q)].slice(0, 5))
  }, [])

  const clear = useCallback(() => {
    setQuery('')
    setResults([])
  }, [])

  return { query, results, recentSearches, search, commitSearch, clear }
}

export function useSearchIndexer() {
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)

  useEffect(() => {
    const entries = Array.from(files.values())
      .filter((f) => !f.isDirectory)
      .map((f) => ({ path: f.path, name: f.name, content: fileContents.get(f.path) ?? f.preview }))
    searchIndex.clear()
    searchIndex.addEntries(entries)
  }, [files, fileContents])

  useEffect(() => {
    let cancelled = false
    async function indexAll() {
      const paths = Array.from(files.keys()).filter((p) => !fileContents.has(p))
      for (let i = 0; i < paths.length; i += 10) {
        if (cancelled) break
        const batch = paths.slice(i, i + 10)
        const contents = await Promise.all(batch.map((p) => window.api.readFile(p)))
        for (let j = 0; j < batch.length; j++) {
          searchIndex.updateEntry({
            path: batch[j],
            name: files.get(batch[j])?.name ?? '',
            content: contents[j],
          })
        }
        await new Promise((r) => setTimeout(r, 50))
      }
    }
    indexAll()
    return () => {
      cancelled = true
    }
  }, [files, fileContents.has])
}
