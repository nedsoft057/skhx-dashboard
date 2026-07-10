import type { SnapshotCandle } from '../hooks/useSnapshot'
import { MiniChart } from './MiniChart'

interface PrecedentPanelProps {
  ticker: string
  label: string
  pct: string
  positive: boolean
  candles: SnapshotCandle[]
  delay?: string
}

export function PrecedentPanel({ ticker, label, pct, positive, candles, delay = '0s' }: PrecedentPanelProps) {
  const chartData = candles.slice(-168).map(c => ({
    value: parseFloat(c.c),
    time: new Date(parseInt(c.T)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }))

  const color = positive ? '#4ade80' : '#f87171'

  return (
    <div
      className="hero-anim hero-fade flex flex-col rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden flex-1"
      style={{ animationDelay: delay }}
    >
      <div className="flex items-start justify-between px-4 pt-4 pb-2">
        <div>
          <p className="text-xs text-white/40 tracking-widest uppercase mb-0.5">{label}</p>
          <p className="text-white font-semibold text-lg" style={{ letterSpacing: '-0.04em' }}>{ticker}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-white/40 mb-0.5">Pre-IPO Δ</p>
          <p className="font-semibold text-sm" style={{ color }}>
            {positive ? '+' : ''}{pct}
          </p>
        </div>
      </div>
      <div className="px-1 pb-3" style={{ height: 90 }}>
        <MiniChart data={chartData} color={color} />
      </div>
    </div>
  )
}
