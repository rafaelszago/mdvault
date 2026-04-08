import { useEffect, useRef } from 'react'
import { useSearch } from '@/hooks/useSearch'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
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

  const handleSelect = (path: string) => {
    commitSearch(query)
    openFile(path)
    setSearchOpen(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-overlay"
      style={{ paddingTop: '18vh', backdropFilter: 'blur(4px)' }}
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full overflow-hidden bg-surface border border-border rounded-[14px]"
        style={{
          maxWidth: 560,
          boxShadow: 'var(--shadow-lg), 0 0 0 1px var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-3 border-b border-border"
          style={{ padding: '18px 22px' }}
        >
          <span className="text-base text-text-secondary">&#128269;</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false)
              if (e.key === 'Enter' && results.length > 0) handleSelect(results[0].path)
            }}
            placeholder="Search files..."
            className="w-full bg-transparent outline-none text-base text-text-primary"
          />
          <kbd
            className="text-[11px] font-mono text-text-secondary bg-bg border border-border rounded-[5px]"
            style={{ padding: '2px 8px' }}
          >
            esc
          </kbd>
        </div>
        <div
          className="overflow-y-auto"
          style={{ maxHeight: 'min(520px, 60vh)', padding: '10px 0' }}
        >
          {query === '' && recentSearches.length > 0 && (
            <div style={{ padding: '12px 20px' }}>
              <p
                className="text-[10px] font-mono font-semibold uppercase text-text-secondary"
                style={{ letterSpacing: '0.1em', marginBottom: 8 }}
              >
                Recent
              </p>
              {recentSearches.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => search(s)}
                  className="block w-full text-left text-sm py-1.5 transition-colors duration-100 text-text-secondary hover:text-text-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {results.map((r) => (
            <SearchResult
              key={r.path}
              name={r.name}
              path={r.path}
              matchedLine={r.matchedLine}
              onClick={() => handleSelect(r.path)}
            />
          ))}
          {query && results.length === 0 && (
            <div className="text-center" style={{ padding: '32px 20px' }}>
              <p className="text-sm text-text-secondary">No results for &ldquo;{query}&rdquo;</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
