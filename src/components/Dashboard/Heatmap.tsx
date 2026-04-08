import { addDays, format, isAfter, startOfWeek, subWeeks } from 'date-fns'
import { useFileStore } from '@/stores/fileStore'

export function Heatmap() {
  const files = useFileStore((s) => s.files)
  const dateCounts = new Map<string, number>()
  for (const file of files.values()) {
    const dateKey = format(new Date(file.created), 'yyyy-MM-dd')
    dateCounts.set(dateKey, (dateCounts.get(dateKey) ?? 0) + 1)
  }

  const maxCount = Math.max(1, ...dateCounts.values())
  const weeks = 26
  const today = new Date()
  const startDate = startOfWeek(subWeeks(today, weeks - 1), { weekStartsOn: 0 })
  const cellSize = 13
  const gap = 3

  const cells: { x: number; y: number; date: string; count: number }[] = []
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const date = addDays(startDate, w * 7 + d)
      if (isAfter(date, today)) continue
      const key = format(date, 'yyyy-MM-dd')
      cells.push({
        x: w * (cellSize + gap),
        y: d * (cellSize + gap),
        date: key,
        count: dateCounts.get(key) ?? 0,
      })
    }
  }

  const getColor = (count: number): string => {
    if (count === 0) return 'var(--bg)'
    const intensity = Math.min(count / maxCount, 1)
    const opacity = 0.25 + intensity * 0.75
    return `rgba(224, 122, 86, ${opacity})`
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={weeks * (cellSize + gap)} height={7 * (cellSize + gap)}>
        {cells.map((cell) => (
          <rect
            key={cell.date}
            x={cell.x}
            y={cell.y}
            width={cellSize}
            height={cellSize}
            rx={3}
            fill={getColor(cell.count)}
            style={{ transition: 'fill 0.15s ease' }}
          >
            <title>{`${cell.date}: ${cell.count} file${cell.count !== 1 ? 's' : ''}`}</title>
          </rect>
        ))}
      </svg>
    </div>
  )
}
