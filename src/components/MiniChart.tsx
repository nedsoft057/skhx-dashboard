import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'

interface MiniChartProps {
  data: { value: number; time: string }[]
  color?: string
}

export function MiniChart({ data, color = '#e8702a' }: MiniChartProps) {
  if (data.length < 2) return (
    <div className="flex items-center justify-center h-full text-white/20 text-xs">loading…</div>
  )
  const gradId = `mg${color.replace('#', '')}`
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Tooltip
          contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11 }}
          labelStyle={{ color: 'rgba(255,255,255,0.5)' }}
          itemStyle={{ color: '#fff' }}
          formatter={(v: unknown) => [`$${(v as number).toFixed(4)}`, '']}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#${gradId})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
