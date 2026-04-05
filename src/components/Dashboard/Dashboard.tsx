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
    <div className="p-4 overflow-y-auto">
      <h2 className="font-display text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard label="Total Files" value={totalFiles} />
        <StatCard label="This Week" value={thisWeek} />
        <StatCard label="This Month" value={thisMonth} />
        <StatCard label="Storage" value={formatFileSize(totalSize)} />
        <StatCard label="Total Words" value={totalWords.toLocaleString()} />
      </div>
      <div className="mb-6">
        <h3 className="font-display text-lg font-semibold mb-3">Tag Usage</h3>
        <TagChart />
      </div>
      <div>
        <h3 className="font-display text-lg font-semibold mb-3">Activity</h3>
        <Heatmap />
      </div>
    </div>
  )
}
