interface StatCardProps {
  label: string
  value: string
  sub?: string
  accent?: boolean
  delay?: string
}

export function StatCard({ label, value, sub, accent, delay = '0s' }: StatCardProps) {
  return (
    <div
      className="hero-anim hero-fade relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-5 py-4"
      style={{ animationDelay: delay }}
    >
      <p className="text-xs font-medium tracking-widest uppercase text-white/40 mb-2">{label}</p>
      <p
        className="text-2xl font-semibold tracking-tight text-white leading-none"
        style={{ letterSpacing: '-0.04em' }}
      >
        {accent ? (
          <span style={{ color: '#e8702a' }}>{value}</span>
        ) : value}
      </p>
      {sub && <p className="text-xs text-white/40 mt-1.5">{sub}</p>}
    </div>
  )
}
