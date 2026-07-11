import { useMemo, useState } from 'react'
import { useGoldrushWS } from './hooks/useGoldrushWS'
import type { WSStatus } from './hooks/useGoldrushWS'
import { useSnapshot } from './hooks/useSnapshot'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, BarChart, Bar
} from 'recharts'

const API_KEY = import.meta.env.VITE_GOLDRUSH_API_KEY ?? ''
const BG = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85'

type Tab = 'pre-ipo' | 'perps' | 'analytics' | 'docs'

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
function fmtPrice(n: number) { return `$${n.toFixed(2)}` }
function fmtBig(n: number) {
  if (n >= 1e9) return `$${(n/1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n/1e6).toFixed(2)}M`
  return `$${(n/1e3).toFixed(1)}K`
}

function StatusBadge({ status }: { status: WSStatus }) {
  const map: Record<WSStatus, { label: string; dot: string }> = {
    live:         { label: 'LIVE · HYPERCORE', dot: '#4ade80' },
    connecting:   { label: 'CONNECTING…',      dot: '#facc15' },
    disconnected: { label: 'RECONNECTING…',    dot: '#facc15' },
    error:        { label: 'AUTH ERROR',        dot: '#f87171' },
  }
  const { label, dot } = map[status]
  return (
    <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase text-white/60 bg-white/10 backdrop-blur border border-white/10 rounded-full px-3 py-1">
      <span className="live-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: dot }} />
      {label}
    </span>
  )
}

function KpiCard({ label, value, sub, accent, green, red }: {
  label: string; value: string; sub?: string
  accent?: boolean; green?: boolean; red?: boolean
}) {
  const color = accent ? '#e8702a' : green ? '#4ade80' : red ? '#f87171' : 'white'
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-5 py-4">
      <p className="text-[10px] font-semibold tracking-widest uppercase text-white/35 mb-2">{label}</p>
      <p className="text-2xl font-semibold leading-none" style={{ letterSpacing: '-0.04em', color }}>{value}</p>
      {sub && <p className="text-xs text-white/35 mt-1.5">{sub}</p>}
    </div>
  )
}

function ChartCard({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5">
      <div className="mb-4">
        <p className="text-white font-semibold" style={{ letterSpacing: '-0.03em' }}>{title}</p>
        <p className="text-white/35 text-xs mt-0.5">{sub}</p>
      </div>
      <div style={{ height: 260 }}>
        {children}
      </div>
    </div>
  )
}

/* ── PRE-IPO PAGE ── */
function PreIPOPage({ candles, spcxCandles, cbrsCandles, stats }: any) {
  const chartData = candles.map((c: any) => ({
    time: fmt(c.timestamp), close: +c.close.toFixed(4),
    high: +c.high.toFixed(4), low: +c.low.toFixed(4), vol: +c.volume_usd.toFixed(0),
  }))
  const spcxData = spcxCandles.slice(-168).map((c: any) => ({ time: new Date(+c.T).toLocaleDateString('en-US',{month:'short',day:'numeric'}), value: +parseFloat(c.c).toFixed(4) }))
  const cbrsData = cbrsCandles.slice(-168).map((c: any) => ({ time: new Date(+c.T).toLocaleDateString('en-US',{month:'short',day:'numeric'}), value: +parseFloat(c.c).toFixed(4) }))

  const prices = chartData.map((d: any) => d.close)
  const minP = prices.length ? Math.min(...prices) * 0.997 : 0
  const maxP = prices.length ? Math.max(...prices) * 1.003 : 1

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="hero-anim hero-reveal" style={{ animationDelay: '0.15s' }}>
        <div className="flex flex-wrap items-end gap-3 mb-3">
          <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
            <span className="block font-playfair italic font-normal text-4xl md:text-5xl lg:text-6xl">SK Hynix</span>
            <span className="block font-semibold text-3xl md:text-4xl lg:text-5xl -mt-1">Pre-IPO Dashboard</span>
          </h1>
          {stats && (
            <span className="text-sm font-semibold px-3 py-1 rounded-full" style={{
              background: stats.positive ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)',
              color: stats.positive ? '#4ade80' : '#f87171',
              border: `1px solid ${stats.positive ? 'rgba(74,222,128,0.25)' : 'rgba(248,113,113,0.25)'}`,
            }}>{stats.pct} 7d</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-white/40 bg-white/8 border border-white/10 rounded-full px-3 py-1">🗓 Nasdaq debut · Q3 2026</span>
          <span className="flex items-center gap-1.5 text-xs text-white/40 bg-white/8 border border-white/10 rounded-full px-3 py-1">
            <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#4ade80] inline-block" />$SKHX · Hyperliquid HIP-3
          </span>
          <span className="text-xs text-white/40 bg-white/8 border border-white/10 rounded-full px-3 py-1">Memory · DRAM · HBM3</span>
        </div>
      </div>

      {/* 6 KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 hero-anim hero-fade" style={{ animationDelay: '0.3s' }}>
        <KpiCard label="Price" value={stats?.price ?? '—'} sub="SKHX / USDC" accent />
        <KpiCard label="7D Change" value={stats?.pct ?? '—'} sub="vs open 7d ago" green={stats?.positive} red={stats && !stats.positive} />
        <KpiCard label="24H Volume" value={stats?.vol ?? '—'} sub="rolling 24 candles" />
        <KpiCard label="7D Volume" value={stats?.vol7d ?? '—'} sub="all candles" />
        <KpiCard label="High 7D" value={stats?.high ?? '—'} sub="7-day peak" />
        <KpiCard label="Low 7D" value={stats?.low ?? '—'} sub="7-day trough" />
      </div>

      {/* Main chart + precedents */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4 hero-anim hero-fade" style={{ animationDelay: '0.45s' }}>
        {/* SKHX chart */}
        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white font-semibold" style={{ letterSpacing: '-0.03em' }}>SKHX / USDC</p>
              <p className="text-white/35 text-xs mt-0.5">1H candles · 7-day rolling · GoldRush WebSocket</p>
            </div>
            <div className="flex gap-1.5">
              <span className="text-[10px] text-white/30 bg-white/5 border border-white/10 rounded-full px-2.5 py-1">1H</span>
              <span className="text-[10px] text-[#e8702a] bg-[#e8702a]/10 border border-[#e8702a]/20 rounded-full px-2.5 py-1">7D</span>
            </div>
          </div>
          <div style={{ height: 280 }}>
            {chartData.length < 2 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2">
                <div className="w-5 h-5 border-2 border-white/20 border-t-[#e8702a] rounded-full animate-spin" />
                <p className="text-white/30 text-xs">Streaming candle data…</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="skhxG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e8702a" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#e8702a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis domain={[minP, maxP]} tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v.toFixed(1)}`} width={55} />
                  <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 12 }} labelStyle={{ color: 'rgba(255,255,255,0.4)' }} itemStyle={{ color: '#e8702a' }} formatter={(v: any) => [`$${Number(v).toFixed(4)}`, 'Close']} />
                  <Area type="monotone" dataKey="close" stroke="#e8702a" strokeWidth={2} fill="url(#skhxG)" dot={false} activeDot={{ r: 4, fill: '#e8702a', stroke: '#000', strokeWidth: 2 }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Precedents stacked */}
        <div className="flex flex-col gap-4">
          <p className="text-[10px] text-white/30 tracking-widest uppercase">IPO Precedents</p>
          {/* SPCX */}
          <div className="flex-1 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-[10px] text-white/35 uppercase tracking-widest">SpaceX Pre-IPO</p>
                <p className="text-white font-semibold text-lg" style={{ letterSpacing: '-0.04em' }}>SPCX</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-white/35">Pre-IPO Δ</p>
                <p className="text-[#4ade80] font-semibold text-sm">+184.3%</p>
              </div>
            </div>
            <div style={{ height: 80 }}>
              {spcxData.length > 1 && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={spcxData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                    <defs><linearGradient id="spcxG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4ade80" stopOpacity={0.3} /><stop offset="100%" stopColor="#4ade80" stopOpacity={0} /></linearGradient></defs>
                    <Area type="monotone" dataKey="value" stroke="#4ade80" strokeWidth={1.5} fill="url(#spcxG)" dot={false} isAnimationActive={false} />
                    <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11 }} itemStyle={{ color: '#4ade80' }} formatter={(v: any) => [`$${Number(v).toFixed(4)}`, '']} labelFormatter={() => ''} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          {/* CBRS */}
          <div className="flex-1 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-[10px] text-white/35 uppercase tracking-widest">Cerebras Pre-IPO</p>
                <p className="text-white font-semibold text-lg" style={{ letterSpacing: '-0.04em' }}>CBRS</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-white/35">Pre-IPO Δ</p>
                <p className="text-[#4ade80] font-semibold text-sm">+92.7%</p>
              </div>
            </div>
            <div style={{ height: 80 }}>
              {cbrsData.length > 1 && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cbrsData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                    <defs><linearGradient id="cbrsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4ade80" stopOpacity={0.3} /><stop offset="100%" stopColor="#4ade80" stopOpacity={0} /></linearGradient></defs>
                    <Area type="monotone" dataKey="value" stroke="#4ade80" strokeWidth={1.5} fill="url(#cbrsG)" dot={false} isAnimationActive={false} />
                    <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11 }} itemStyle={{ color: '#4ade80' }} formatter={(v: any) => [`$${Number(v).toFixed(4)}`, '']} labelFormatter={() => ''} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Volume bar chart */}
      {chartData.length > 1 && (
        <ChartCard title="Hourly Volume (USD)" sub="7-day window · all candles">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => fmtBig(v).replace('$','')} width={45} />
              <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 12 }} labelStyle={{ color: 'rgba(255,255,255,0.4)' }} itemStyle={{ color: '#e8702a' }} formatter={(v: unknown) => [fmtBig(v as number), 'Volume']} />
              <Bar dataKey="vol" fill="#e8702a" fillOpacity={0.7} radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </div>
  )
}

/* ── PERPS PAGE ── */
function PerpsPage({ candles, stats }: any) {
  const chartData = candles.map((c: any) => ({
    time: fmt(c.timestamp),
    close: +c.close.toFixed(4),
    high: +c.high.toFixed(4),
    low: +c.low.toFixed(4),
    spread: +(c.high - c.low).toFixed(4),
  }))

  return (
    <div className="flex flex-col gap-5">
      <div className="hero-anim hero-reveal" style={{ animationDelay: '0.15s' }}>
        <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
          <span className="block font-playfair italic font-normal text-4xl md:text-5xl">SK Hynix</span>
          <span className="block font-semibold text-3xl md:text-4xl -mt-1">Perps Overview</span>
        </h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 hero-anim hero-fade" style={{ animationDelay: '0.3s' }}>
        <KpiCard label="Mark Price" value={stats?.price ?? '—'} sub="SKHX / USDC" accent />
        <KpiCard label="24H Volume" value={stats?.vol ?? '—'} sub="rolling 24 candles" />
        <KpiCard label="Open Interest" value={stats?.oi ?? '—'} sub="last candle vol" />
        <KpiCard label="Funding" value="—" sub="not tracked yet" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 hero-anim hero-fade" style={{ animationDelay: '0.4s' }}>
        <ChartCard title="Price (Close)" sub="1H candles · 7-day">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v.toFixed(1)}`} width={55} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 12 }} labelStyle={{ color: 'rgba(255,255,255,0.4)' }} itemStyle={{ color: '#e8702a' }} formatter={(v: any) => [`$${Number(v).toFixed(4)}`, 'Close']} />
                <Line type="monotone" dataKey="close" stroke="#e8702a" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-full text-white/20 text-xs">streaming…</div>}
        </ChartCard>

        <ChartCard title="High / Low Spread" sub="candle range per hour">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="spreadG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v.toFixed(2)}`} width={55} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 12 }} labelStyle={{ color: 'rgba(255,255,255,0.4)' }} itemStyle={{ color: '#a78bfa' }} formatter={(v: any) => [`$${Number(v).toFixed(4)}`, 'Spread']} />
                <Area type="monotone" dataKey="spread" stroke="#a78bfa" strokeWidth={2} fill="url(#spreadG)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-full text-white/20 text-xs">streaming…</div>}
        </ChartCard>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 hero-anim hero-fade" style={{ animationDelay: '0.5s' }}>
        <p className="text-white font-semibold mb-1" style={{ letterSpacing: '-0.03em' }}>Trade $SKHX perps on Hyperliquid</p>
        <p className="text-white/40 text-sm mb-4">Full order book, leverage, and positions live on Hyperliquid's native interface.</p>
        <a href="https://app.hyperliquid.xyz/trade/SKHX" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#e8702a] hover:bg-[#d2611f] text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-all hover:scale-[1.03] active:scale-95">
          Open Hyperliquid ↗
        </a>
      </div>
    </div>
  )
}

/* ── ANALYTICS PAGE ── */
function AnalyticsPage({ candles, spcxCandles, cbrsCandles, stats }: any) {
  const chartData = candles.map((c: any) => ({
    time: fmt(c.timestamp),
    close: +c.close.toFixed(4),
    vol: +c.volume_usd.toFixed(0),
  }))
  const spcxData = spcxCandles.slice(-168).map((c: any) => ({ time: new Date(+c.T).toLocaleDateString('en-US',{month:'short',day:'numeric'}), value: +parseFloat(c.c).toFixed(4) }))
  const cbrsData = cbrsCandles.slice(-168).map((c: any) => ({ time: new Date(+c.T).toLocaleDateString('en-US',{month:'short',day:'numeric'}), value: +parseFloat(c.c).toFixed(4) }))

  return (
    <div className="flex flex-col gap-5">
      <div className="hero-anim hero-reveal" style={{ animationDelay: '0.15s' }}>
        <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
          <span className="block font-playfair italic font-normal text-4xl md:text-5xl">SK Hynix</span>
          <span className="block font-semibold text-3xl md:text-4xl -mt-1">Analytics</span>
        </h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 hero-anim hero-fade" style={{ animationDelay: '0.3s' }}>
        <KpiCard label="7D Change" value={stats?.pct ?? '—'} sub="SKHX / USDC" green={stats?.positive} red={stats && !stats.positive} />
        <KpiCard label="SpaceX Precedent" value="+184.3%" sub="pre-IPO comp" green />
        <KpiCard label="Cerebras Precedent" value="+92.7%" sub="pre-IPO comp" green />
        <KpiCard label="Sector" value="Memory" sub="DRAM · NAND · HBM3" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 hero-anim hero-fade" style={{ animationDelay: '0.4s' }}>
        <ChartCard title="SKHX Price" sub="7-day · 1H candles">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs><linearGradient id="aG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e8702a" stopOpacity={0.4}/><stop offset="100%" stopColor="#e8702a" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v=>`$${v.toFixed(0)}`} width={45} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 11 }} itemStyle={{ color: '#e8702a' }} formatter={(v:any)=>[`${Number(v).toFixed(4)}`,'Close']} />
                <Area type="monotone" dataKey="close" stroke="#e8702a" strokeWidth={2} fill="url(#aG)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-full text-white/20 text-xs">streaming…</div>}
        </ChartCard>

        <ChartCard title="SPCX Price" sub="7-day snapshot · 1H">
          {spcxData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spcxData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs><linearGradient id="bG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4ade80" stopOpacity={0.4}/><stop offset="100%" stopColor="#4ade80" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v=>`$${v.toFixed(0)}`} width={45} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 11 }} itemStyle={{ color: '#4ade80' }} formatter={(v:any)=>[`${Number(v).toFixed(4)}`,'Close']} />
                <Area type="monotone" dataKey="value" stroke="#4ade80" strokeWidth={2} fill="url(#bG)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-full text-white/20 text-xs">loading…</div>}
        </ChartCard>

        <ChartCard title="CBRS Price" sub="7-day snapshot · 1H">
          {cbrsData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cbrsData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs><linearGradient id="cG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#60a5fa" stopOpacity={0.4}/><stop offset="100%" stopColor="#60a5fa" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v=>`$${v.toFixed(0)}`} width={45} />
                <Tooltip contentStyle={{ background: 'rgba(10,10,10,0.92)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, fontSize: 11 }} itemStyle={{ color: '#60a5fa' }} formatter={(v:any)=>[`${Number(v).toFixed(4)}`,'Close']} />
                <Area type="monotone" dataKey="value" stroke="#60a5fa" strokeWidth={2} fill="url(#cG)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-full text-white/20 text-xs">loading…</div>}
        </ChartCard>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 hero-anim hero-fade" style={{ animationDelay: '0.5s' }}>
        <p className="text-white font-semibold mb-1" style={{ letterSpacing: '-0.03em' }}>Deeper analytics</p>
        <p className="text-white/40 text-sm mb-4">For full order flow, liquidations, and funding across all HIP-3 markets, use Hyperliquid's own stats dashboard.</p>
        <a href="https://stats.hyperliquid.xyz" target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-all hover:scale-[1.03] active:scale-95">
          Open Hyperliquid Stats ↗
        </a>
      </div>
    </div>
  )
}

/* ── DOCS PAGE ── */
function DocsPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="hero-anim hero-reveal" style={{ animationDelay: '0.15s' }}>
        <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
          <span className="block font-playfair italic font-normal text-4xl md:text-5xl">SK Hynix</span>
          <span className="block font-semibold text-3xl md:text-4xl -mt-1">Docs & About</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 hero-anim hero-fade" style={{ animationDelay: '0.3s' }}>
        {[
          { title: 'What is $SKHX?', body: 'A synthetic pre-IPO perpetual market tracking SK Hynix ahead of its expected Nasdaq debut, listed via Hyperliquid\'s HIP-3 framework. Price data streams live from GoldRush.' },
          { title: 'What is HIP-3?', body: 'Hyperliquid Improvement Proposal 3 enables permissionless listing of pre-IPO perpetual contracts on HyperCore Mainnet, tradeable with full on-chain order books and leverage.' },
          { title: 'Why SK Hynix?', body: 'SK Hynix is the world\'s #2 memory chip maker, dominant in HBM3 supply for AI accelerators. Its Nasdaq debut is expected Q3 2026, making it one of the most anticipated tech listings of the decade.' },
          { title: 'Data sources', body: 'Live OHLCV data streams via GoldRush\'s WebSocket API (graphql-transport-ws) from HyperCore Mainnet. Precedent charts (SPCX, CBRS) use GoldRush\'s REST snapshot endpoint with full backfill.' },
        ].map(({ title, body }) => (
          <div key={title} className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5">
            <p className="text-white font-semibold mb-2" style={{ letterSpacing: '-0.03em' }}>{title}</p>
            <p className="text-white/50 text-sm leading-relaxed">{body}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 hero-anim hero-fade" style={{ animationDelay: '0.45s' }}>
        <p className="text-white font-semibold mb-3" style={{ letterSpacing: '-0.03em' }}>External links</p>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Hyperliquid Docs', href: 'https://hyperliquid.gitbook.io/hyperliquid-docs' },
            { label: 'GoldRush Dev', href: 'https://goldrush.dev' },
            { label: 'Trade SKHX', href: 'https://app.hyperliquid.xyz/trade/SKHX' },
            { label: 'HyperCore Stats', href: 'https://stats.hyperliquid.xyz' },
          ].map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
              className="text-[#e8702a] text-sm font-medium hover:underline">
              {label} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ── ROOT ── */
export default function App() {
  const [tab, setTab] = useState<Tab>('pre-ipo')
  const { candles, status } = useGoldrushWS(API_KEY)
  const { spcxCandles, cbrsCandles } = useSnapshot(API_KEY)

  const stats = useMemo(() => {
    if (candles.length === 0) return null
    const last = candles[candles.length - 1]
    const first = candles[0]
    const vol24 = candles.slice(-24).reduce((s, c) => s + c.volume_usd, 0)
    const vol7d = candles.reduce((s, c) => s + c.volume_usd, 0)
    const oi = last.volume
    const pctChange = ((last.close - first.open) / first.open) * 100
    const highs = candles.map(c => c.high)
    const lows  = candles.map(c => c.low)
    return {
      price: fmtPrice(last.close),
      pct: `${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(2)}%`,
      positive: pctChange >= 0,
      vol: fmtBig(vol24),
      vol7d: fmtBig(vol7d),
      oi: oi >= 1e6 ? `${(oi/1e6).toFixed(2)}M` : `${(oi/1e3).toFixed(1)}K`,
      high: fmtPrice(Math.max(...highs)),
      low:  fmtPrice(Math.min(...lows)),
    }
  }, [candles])

  const TABS: { id: Tab; label: string }[] = [
    { id: 'pre-ipo', label: 'Pre-IPO' },
    { id: 'perps',   label: 'Perps' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'docs',    label: 'Docs' },
  ]

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-black" style={{ fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em' }}>
      {/* BG */}
      <div className="fixed inset-0 z-0 bg-center bg-cover bg-no-repeat hero-zoom" style={{ backgroundImage: `url(${BG})` }} />
      <div className="fixed inset-0 z-10 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.78) 40%, rgba(0,0,0,0.93) 100%)' }} />

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2.5">
          <svg width="20" height="20" viewBox="0 0 256 256" fill="none">
            <path d="M256 256L128 256L0 128L128 128Z" fill="white" />
            <path d="M256 128L128 128L0 0L128 0Z" fill="white" />
          </svg>
          <span className="font-playfair italic text-white text-lg">SK Hynix</span>
        </div>

        {/* Center pill */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-0.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-1.5 py-1.5">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                tab === id ? 'bg-white text-gray-900' : 'text-white/65 hover:bg-white/15 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <StatusBadge status={status} />
          <a href="https://app.hyperliquid.xyz/trade/SKHX" target="_blank" rel="noopener noreferrer"
            className="hidden md:block bg-[#e8702a] hover:bg-[#d2611f] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all hover:scale-[1.03] active:scale-95">
            Trade $SKHX
          </a>
        </div>
      </nav>

      {/* Mobile tab bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex bg-black/80 backdrop-blur-md border-t border-white/10">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex-1 py-3 text-xs font-medium transition-colors ${
              tab === id ? 'text-[#e8702a]' : 'text-white/40'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* PAGE CONTENT */}
      <div className="relative z-20 pt-20 pb-20 md:pb-10 px-5 md:px-10 lg:px-14">
        {tab === 'pre-ipo'    && <PreIPOPage    candles={candles} spcxCandles={spcxCandles} cbrsCandles={cbrsCandles} stats={stats} />}
        {tab === 'perps'      && <PerpsPage      candles={candles} stats={stats} />}
        {tab === 'analytics'  && <AnalyticsPage  candles={candles} spcxCandles={spcxCandles} cbrsCandles={cbrsCandles} stats={stats} />}
        {tab === 'docs'       && <DocsPage />}

        <div className="flex items-center justify-between text-[10px] text-white/20 mt-8">
          <p>Data via GoldRush · Hyperliquid HyperCore Mainnet · ~7 day rolling window</p>
          <p className="hidden md:block">Not financial advice. Pre-IPO perps carry significant risk.</p>
        </div>
      </div>
    </div>
  )
}
