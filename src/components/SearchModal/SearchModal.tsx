import { useEffect, useRef } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { useFileStore } from '@/stores/fileStore'
import { useSearch } from '@/hooks/useSearch'
import { SearchResult } from './SearchResult'

export function SearchModal() {
  const searchOpen = useUIStore((s) => s.searchOpen)
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  const openFile = useFileStore((s) => s.openFile)
  const { query, results, recentSearches, search, commitSearch, clear } = useSearch()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50)
    else clear()
  }, [searchOpen, clear])

  if (!searchOpen) return null

  const handleSelect = (path: string) => { commitSearch(query); openFile(path); setSearchOpen(false) }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/40"
      onClick={() => setSearchOpen(false)}>
      <div className="w-full max-w-xl bg-[var(--surface)] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}>
        <div className="p-4">
          <input ref={inputRef} value={query} onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false)
              if (e.key === 'Enter' && results.length > 0) handleSelect(results[0].path)
            }}
            placeholder="Search files..." className="w-full text-lg bg-transparent outline-none placeholder:text-[var(--text-secondary)]" />
        </div>
        <div className="max-h-80 overflow-y-auto">
          {query === '' && recentSearches.length > 0 && (
            <div className="px-4 py-2">
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-2">Recent Searches</p>
              {recentSearches.map((s) => (
                <button key={s} onClick={() => search(s)}
                  className="block w-full text-left text-sm py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">{s}</button>
              ))}
            </div>
          )}
          {results.map((r) => (
            <SearchResult key={r.path} name={r.name} path={r.path} matchedLine={r.matchedLine} onClick={() => handleSelect(r.path)} />
          ))}
          {query && results.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-[var(--text-secondary)]">No results found</div>
          )}
        </div>
      </div>
    </div>
  )
}
