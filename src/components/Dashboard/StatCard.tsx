interface Props { label: string; value: string | number }
export function StatCard({ label, value }: Props) {
  return (
    <div className="bg-[var(--surface)] rounded-xl p-5 border border-[var(--border)]" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
      <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-2">{label}</p>
      <p className="font-display text-3xl font-bold">{value}</p>
    </div>
  )
}
