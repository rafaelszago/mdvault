interface Props { label: string; value: string | number }
export function StatCard({ label, value }: Props) {
  return (
    <div className="bg-[var(--surface)] rounded-lg p-4 shadow-sm border border-[var(--border)]">
      <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">{label}</p>
      <p className="font-display text-2xl font-bold">{value}</p>
    </div>
  )
}
