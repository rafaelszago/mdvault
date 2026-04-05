import Fuse from 'fuse.js'

export interface SearchEntry {
  path: string
  name: string
  content: string
}

export interface SearchHit {
  path: string
  name: string
  matchedLine: string
  score: number
}

export class SearchIndex {
  private entries: SearchEntry[] = []
  private fuse: Fuse<SearchEntry>

  constructor() {
    this.fuse = this.buildFuse([])
  }

  private buildFuse(entries: SearchEntry[]): Fuse<SearchEntry> {
    return new Fuse(entries, {
      keys: [
        { name: 'name', weight: 2 },
        { name: 'content', weight: 1 },
      ],
      includeScore: true,
      includeMatches: true,
      threshold: 0.4,
      ignoreLocation: true,
      minMatchCharLength: 2,
    })
  }

  addEntries(entries: SearchEntry[]): void {
    this.entries = [...this.entries, ...entries]
    this.fuse = this.buildFuse(this.entries)
  }

  updateEntry(entry: SearchEntry): void {
    const idx = this.entries.findIndex((e) => e.path === entry.path)
    if (idx >= 0) {
      this.entries[idx] = entry
    } else {
      this.entries.push(entry)
    }
    this.fuse = this.buildFuse(this.entries)
  }

  removeEntry(path: string): void {
    this.entries = this.entries.filter((e) => e.path !== path)
    this.fuse = this.buildFuse(this.entries)
  }

  search(query: string, limit = 20): SearchHit[] {
    if (!query.trim()) return []
    const results = this.fuse.search(query, { limit })
    return results.map((r) => {
      let matchedLine = ''
      if (r.matches) {
        for (const match of r.matches) {
          if (match.key === 'content' && match.value) {
            const idx = match.indices?.[0]?.[0] ?? 0
            const lineStart = match.value.lastIndexOf('\n', idx) + 1
            const lineEnd = match.value.indexOf('\n', idx)
            matchedLine = match.value.slice(lineStart, lineEnd === -1 ? undefined : lineEnd).trim()
            break
          }
        }
      }
      return {
        path: r.item.path,
        name: r.item.name,
        matchedLine,
        score: r.score ?? 1,
      }
    })
  }

  clear(): void {
    this.entries = []
    this.fuse = this.buildFuse([])
  }
}
