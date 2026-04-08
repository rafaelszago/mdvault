import { isThisMonth, isThisWeek } from 'date-fns'
import { useFileStore } from '@/stores/fileStore'
import { formatFileSize, wordCount } from '@/utils/format'
import { Heatmap } from './Heatmap'
import { StatCard } from './StatCard'
import { TagChart } from './TagChart'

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
      <h2
        style={{
          fontSize: 28,
          fontWeight: 700,
          marginBottom: 32,
          letterSpacing: '-0.02em',
        }}
      >
        Dashboard
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
          marginBottom: 40,
        }}
      >
        <StatCard label="Total Files" value={totalFiles} />
        <StatCard label="This Week" value={thisWeek} />
        <StatCard label="This Month" value={thisMonth} />
        <StatCard label="Storage" value={formatFileSize(totalSize)} />
        <StatCard label="Total Words" value={totalWords.toLocaleString()} />
      </div>

      <section style={{ marginBottom: 40 }}>
        <h3
          className="text-[11px] font-mono font-semibold uppercase text-text-secondary"
          style={{ letterSpacing: '0.1em', marginBottom: 16 }}
        >
          Tag Usage
        </h3>
        <div className="bg-surface border border-border rounded-xl" style={{ padding: 20 }}>
          <TagChart />
        </div>
      </section>

      <section>
        <h3
          className="text-[11px] font-mono font-semibold uppercase text-text-secondary"
          style={{ letterSpacing: '0.1em', marginBottom: 16 }}
        >
          Activity
        </h3>
        <div className="bg-surface border border-border rounded-xl" style={{ padding: 20 }}>
          <Heatmap />
        </div>
      </section>
    </div>
  )
}
