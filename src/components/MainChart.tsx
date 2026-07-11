import type { Candle } from '../hooks/useGoldrushWS'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface MainChartProps {
  candles: Candle[]
}

function fmt(ts: number | string) {
  let d: Date
  if (typeof ts === 'string') {
    d = new Date(ts)
  } else if (ts > 1e12) {
    d = new Date(ts)
  } else {
    d = new Date(ts * 1000)
  }
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function MainChart({ candles }: MainChartProps) {
  const data = candles.map(c => ({
    time: fmt(c.timestamp),
    close: Number(c.close.toFixed(4)),
  }))

  const prices = data.map(d => d.close)
  const minP = prices.length ? Math.min(...prices) * 0.997 : 0
  const maxP = prices.length ? Math.max(...prices) * 1.003 : 1

  if (data.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2">
        <div className="w-6 h-6 border-2 border-white/20 border-t-[#e8702a] rounded-full animate-spin" />
        <p className="text-white/30 text-xs">Awaiting stream data…</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="skhxGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e8702a" stopOpacity={0.35} />
            <stop offset="60%" stopColor="#e8702a" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#e8702a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis
          dataKey="time"
          tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[minP, maxP]}
          tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => `$${v.toFixed(3)}`}
          width={60}
        />
        <Tooltip
          contentStyle={{
            background: 'rgba(10,10,10,0.9)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 10,
            fontSize: 12,
          }}
          labelStyle={{ color: 'rgba(255,255,255,0.5)', marginBottom: 4 }}
          itemStyle={{ color: '#e8702a' }}
          formatter={(v: unknown) => [`$${(v as number).toFixed(4)}`, 'Price']}
        />
        <Area
          type="monotone"
          dataKey="close"
          stroke="#e8702a"
          strokeWidth={2}
          fill="url(#skhxGrad)"
          dot={false}
          activeDot={{ r: 4, fill: '#e8702a', stroke: '#000', strokeWidth: 2 }}
          isAnimationActive={true}
          animationDuration={800}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
