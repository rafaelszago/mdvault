interface Props {
  label: string
  value: string | number
}
export function StatCard({ label, value }: Props) {
  return (
    <div
      className="rounded-xl transition-all duration-200 bg-surface border border-border hover:border-accent hover:-translate-y-px"
      style={{
        padding: '24px 28px',
        boxShadow: 'var(--shadow-sm)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
      }}
    >
      <p
        className="font-mono font-semibold uppercase text-text-secondary"
        style={{ fontSize: 10, letterSpacing: '0.1em', marginBottom: 12 }}
      >
        {label}
      </p>
      <p className="font-display" style={{ fontSize: 32, fontWeight: 700, lineHeight: 1 }}>
        {value}
      </p>
    </div>
  )
}
