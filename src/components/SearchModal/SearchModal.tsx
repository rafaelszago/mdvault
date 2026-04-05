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
    <div
      className="fixed inset-0 z-50 flex items-start justify-center"
      style={{ paddingTop: '18vh', background: 'var(--overlay)', backdropFilter: 'blur(4px)' }}
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full overflow-hidden"
        style={{
          maxWidth: 560,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          boxShadow: 'var(--shadow-lg), 0 0 0 1px var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: 16 }}>&#128269;</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false)
              if (e.key === 'Enter' && results.length > 0) handleSelect(results[0].path)
            }}
            placeholder="Search files..."
            className="w-full bg-transparent outline-none"
            style={{ fontSize: 16, color: 'var(--text-primary)' }}
          />
          <kbd style={{
            padding: '2px 8px',
            fontSize: 11,
            fontFamily: '"JetBrains Mono", monospace',
            color: 'var(--text-secondary)',
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: 5,
          }}>esc</kbd>
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: 360 }}>
          {query === '' && recentSearches.length > 0 && (
            <div style={{ padding: '12px 20px' }}>
              <p style={{
                fontSize: 10,
                fontFamily: '"JetBrains Mono", monospace',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--text-secondary)',
                marginBottom: 8,
              }}>Recent</p>
              {recentSearches.map((s) => (
                <button
                  key={s}
                  onClick={() => search(s)}
                  className="block w-full text-left text-sm py-1.5 transition-colors duration-100"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)' }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {results.map((r) => (
            <SearchResult key={r.path} name={r.name} path={r.path} matchedLine={r.matchedLine} onClick={() => handleSelect(r.path)} />
          ))}
          {query && results.length === 0 && (
            <div style={{ padding: '32px 20px', textAlign: 'center' }}>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>No results for &ldquo;{query}&rdquo;</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
