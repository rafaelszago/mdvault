import { useFileStore } from '@/stores/fileStore'
import { isThisWeek, isThisMonth } from 'date-fns'
import { formatFileSize, wordCount } from '@/utils/format'
import { StatCard } from './StatCard'
import { TagChart } from './TagChart'
import { Heatmap } from './Heatmap'

export function Dashboard() {
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)

  const allFiles = Array.from(files.values()).filter((f) => !f.isDirectory)
  const totalFiles = allFiles.length
  const thisWeek = allFiles.filter((f) => isThisWeek(new Date(f.created))).length
  const thisMonth = allFiles.filter((f) => isThisMonth(new Date(f.created))).length
  const totalSize = allFiles.reduce((sum, f) => sum + f.size, 0)

  let totalWords = 0
  for (const file of allFiles) {
    const content = fileContents.get(file.path)
    if (content) totalWords += wordCount(content)
    else totalWords += wordCount(file.preview) * 5
  }

  return (
    <div style={{ padding: '40px 48px', maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{
        fontSize: 28,
        fontWeight: 700,
        marginBottom: 32,
        letterSpacing: '-0.02em',
      }}>Dashboard</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40 }}>
        <StatCard label="Total Files" value={totalFiles} />
        <StatCard label="This Week" value={thisWeek} />
        <StatCard label="This Month" value={thisMonth} />
        <StatCard label="Storage" value={formatFileSize(totalSize)} />
        <StatCard label="Total Words" value={totalWords.toLocaleString()} />
      </div>

      <section style={{ marginBottom: 40 }}>
        <h3 style={{
          fontSize: 11,
          fontFamily: '"JetBrains Mono", monospace',
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: 16,
        }}>Tag Usage</h3>
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 20,
        }}>
          <TagChart />
        </div>
      </section>

      <section>
        <h3 style={{
          fontSize: 11,
          fontFamily: '"JetBrains Mono", monospace',
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: 16,
        }}>Activity</h3>
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 20,
        }}>
          <Heatmap />
        </div>
      </section>
    </div>
  )
}
