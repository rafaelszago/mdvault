interface Props { label: string; value: string | number }
export function StatCard({ label, value }: Props) {
  return (
    <div
      className="rounded-xl transition-all duration-200"
      style={{
        padding: '24px 28px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--accent)'
        e.currentTarget.style.boxShadow = 'var(--shadow-md)'
        e.currentTarget.style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <p
        style={{
          fontSize: 10,
          fontFamily: '"JetBrains Mono", monospace',
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--text-secondary)',
          marginBottom: 12,
        }}
      >
        {label}
      </p>
      <p className="font-display" style={{ fontSize: 32, fontWeight: 700, lineHeight: 1 }}>{value}</p>
    </div>
  )
}
