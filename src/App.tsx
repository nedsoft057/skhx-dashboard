import { useMemo, useState } from 'react'
import { useGoldrushWS } from './hooks/useGoldrushWS'
import type { WSStatus } from './hooks/useGoldrushWS'
import { useSnapshot } from './hooks/useSnapshot'
import { StatCard } from './components/StatCard'
import { MainChart } from './components/MainChart'
import { PrecedentPanel } from './components/PrecedentPanel'

const API_KEY = import.meta.env.VITE_GOLDRUSH_API_KEY ?? ''

const BG_IMAGE = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260609_195923_b0ba8ace-1d1d-4f2c-9a28-1ab84b330680.png&w=1280&q=85'

function StatusBadge({ status }: { status: WSStatus }) {
  const map: Record<WSStatus, { label: string; dot: string }> = {
    live:         { label: 'LIVE · HYPERCORE', dot: '#4ade80' },
    connecting:   { label: 'CONNECTING…',       dot: '#facc15' },
    disconnected: { label: 'RECONNECTING…',     dot: '#facc15' },
    error:        { label: 'AUTH ERROR',         dot: '#f87171' },
  }
  const { label, dot } = map[status]
  return (
    <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-widest uppercase text-white/60 bg-white/10 backdrop-blur border border-white/10 rounded-full px-3 py-1">
      <span className="live-dot w-1.5 h-1.5 rounded-full inline-block" style={{ background: dot }} />
      {label}
    </span>
  )
}

export default function App() {
  const { candles, status } = useGoldrushWS(API_KEY)
  const { spcxCandles, cbrsCandles } = useSnapshot(API_KEY)
  const [activeTab, setActiveTab] = useState('Pre-IPO')

  const stats = useMemo(() => {
    if (candles.length === 0) return null
    const last = candles[candles.length - 1]
    const first = candles[0]
    const vol24 = candles.slice(-24).reduce((s, c) => s + c.volume_usd, 0)
    const oi = candles.slice(-1)[0]?.volume ?? 0
    const pctChange = ((last.close - first.open) / first.open) * 100
    return {
      price: `$${last.close.toFixed(4)}`,
      pct: `${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(2)}%`,
      positive: pctChange >= 0,
      vol: vol24 >= 1e6 ? `$${(vol24 / 1e6).toFixed(2)}M` : `$${(vol24 / 1e3).toFixed(1)}K`,
      oi: oi >= 1e6 ? `${(oi / 1e6).toFixed(2)}M` : `${(oi / 1e3).toFixed(1)}K`,
    }
  }, [candles])

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-black" style={{ fontFamily: "'Inter', sans-serif", letterSpacing: '-0.02em' }}>

      {/* Full-bleed background */}
      <div
        className="fixed inset-0 z-0 bg-center bg-cover bg-no-repeat hero-zoom"
        style={{ backgroundImage: `url(${BG_IMAGE})` }}
      />
      {/* Dark overlay — heavier at bottom so cards read */}
      <div className="fixed inset-0 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.72) 40%, rgba(0,0,0,0.88) 100%)' }}
      />

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4">
        {/* Wordmark */}
        <div className="flex items-center gap-2.5">
          <svg width="22" height="22" viewBox="0 0 256 256" fill="none">
            <path d="M256 256L128 256L0 128L128 128Z" fill="white" />
            <path d="M256 128L128 128L0 0L128 0Z" fill="white" />
          </svg>
          <span className="font-playfair italic text-white text-xl">SK Hynix</span>
        </div>

        {/* Center pill */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-2 py-1.5">
          {['Pre-IPO', 'Perps', 'Analytics', 'Docs'].map((item) => (
          <button
            key={item}
            onClick={() => setActiveTab(item)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              item === activeTab
                ? 'bg-white text-gray-900'
                : 'text-white/70 hover:bg-white/15 hover:text-white'
            }`}
          >
            {item}
          </button>
        ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <StatusBadge status={status} />
          <button
          onClick={() => window.open('https://app.hyperliquid.xyz/trade/SKHX', '_blank')}
          className="hidden md:block bg-[#e8702a] hover:bg-[#d2611f] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all hover:scale-[1.03] active:scale-95"
        >
          Trade $SKHX
        </button>
        </div>
      </nav>

      {/* CONTENT */}
      <div className="relative z-20 min-h-screen pt-24 pb-10 px-6 md:px-10 lg:px-14 flex flex-col gap-5">

        {activeTab === 'Pre-IPO' && (
      <>
      {/* Header */}
        <div className="hero-anim hero-reveal" style={{ animationDelay: '0.2s' }}>
          <div className="flex flex-wrap items-end gap-4 mb-1">
            <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
              <span className="block font-playfair italic font-normal text-4xl md:text-5xl lg:text-6xl">SK Hynix</span>
              <span className="block font-semibold text-3xl md:text-4xl lg:text-5xl -mt-1">Pre-IPO Dashboard</span>
            </h1>
            {stats && (
              <span
                className="text-sm font-semibold px-3 py-1 rounded-full"
                style={{
                  background: stats.positive ? 'rgba(74,222,128,0.12)' : 'rgba(248,113,113,0.12)',
                  color: stats.positive ? '#4ade80' : '#f87171',
                  border: `1px solid ${stats.positive ? 'rgba(74,222,128,0.25)' : 'rgba(248,113,113,0.25)'}`,
                }}
              >
                {stats.pct} 7d
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-xs text-white/40 bg-white/8 border border-white/10 rounded-full px-3 py-1">
              🗓 Nasdaq debut · Q3 2026
            </span>
            <span className="flex items-center gap-1.5 text-xs text-white/40 bg-white/8 border border-white/10 rounded-full px-3 py-1">
              <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#4ade80] inline-block" />
              $SKHX · Hyperliquid HIP-3
            </span>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            label="Price"
            value={stats?.price ?? '—'}
            sub="SKHX / USDC"
            accent
            delay="0.3s"
          />
          <StatCard
            label="24H Volume"
            value={stats?.vol ?? '—'}
            sub="rolling 24 candles"
            delay="0.4s"
          />
          <StatCard
            label="Open Interest"
            value={stats?.oi ?? '—'}
            sub="last candle vol"
            delay="0.5s"
          />
          <StatCard
            label="Sector"
            value="Memory"
            sub="DRAM · NAND · HBM3"
            delay="0.6s"
          />
        </div>

        {/* 70/30 Main Row */}
        <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0">

          {/* Main Chart — 70% */}
          <div
            className="hero-anim hero-fade flex-1 lg:flex-[7] rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-5 flex flex-col"
            style={{ animationDelay: '0.5s', minHeight: 380 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-white font-semibold text-base" style={{ letterSpacing: '-0.03em' }}>SKHX / USDC</p>
                <p className="text-white/40 text-xs mt-0.5">1H candles · 7-day rolling · GoldRush stream</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/30 bg-white/5 border border-white/10 rounded-full px-2.5 py-1">1H</span>
                <span className="text-[10px] text-[#e8702a] bg-[#e8702a]/10 border border-[#e8702a]/20 rounded-full px-2.5 py-1">7D</span>
              </div>
            </div>
            <div className="flex-1 min-h-0" style={{ height: 340 }}>
              <MainChart candles={candles} />
            </div>
          </div>

          {/* Precedent Panels — 30% */}
          <div className="flex flex-row lg:flex-col lg:flex-[3] gap-4" style={{ minWidth: 0 }}>
            <div className="flex-1 flex flex-col gap-1">
              <p className="text-[10px] text-white/30 tracking-widest uppercase px-1 mb-1">IPO Precedents</p>
              <PrecedentPanel
                ticker="SPCX"
                label="SpaceX Pre-IPO"
                pct="+184.3%"
                positive
                candles={spcxCandles}
                delay="0.65s"
              />
            </div>
            <div className="flex-1 flex flex-col gap-1">
              <p className="text-[10px] text-white/30 tracking-widest uppercase px-1 mb-1 hidden lg:block">&nbsp;</p>
              <PrecedentPanel
                ticker="CBRS"
                label="Cerebras Pre-IPO"
                pct="+92.7%"
                positive
                candles={cbrsCandles}
                delay="0.75s"
              />
            </div>
          </div>
        </div>

        </>
      )}

      {activeTab === 'Perps' && (
        <div className="hero-anim hero-reveal flex flex-col gap-5" style={{ animationDelay: '0.2s' }}>
          <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
            <span className="block font-playfair italic text-4xl md:text-5xl lg:text-6xl">SK Hynix</span>
            <span className="block font-semibold text-3xl md:text-4xl lg:text-5xl -mt-1">Perps Overview</span>
          </h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Mark Price" value={stats?.price ?? '-'} sub="SKHX / USDC" accent delay="0.3s" />
            <StatCard label="24H Volume" value={stats?.vol ?? '-'} sub="rolling 24 candles" delay="0.4s" />
            <StatCard label="Open Interest" value={stats?.oi ?? '-'} sub="last candle vol" delay="0.5s" />
            <StatCard label="Funding" value="—" sub="not tracked yet" delay="0.6s" />
          </div>
          <div className="hero-anim hero-fade rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 flex flex-col gap-3" style={{ animationDelay: '0.5s' }}>
            <p className="text-white font-semibold text-base">Trade $SKHX perps on Hyperliquid</p>
            <p className="text-white/50 text-xs">Full order book, leverage, and positions live on Hyperliquid's native interface.</p>
            <button
              onClick={() => window.open('https://app.hyperliquid.xyz/trade/SKHX', '_blank')}
              className="self-start bg-[#e8702a] hover:bg-[#d2611f] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all hover:scale-[1.03] active:scale-95"
            >
              Open Hyperliquid ↗
            </button>
          </div>
        </div>
      )}

      {activeTab === 'Analytics' && (
        <div className="hero-anim hero-reveal flex flex-col gap-5" style={{ animationDelay: '0.2s' }}>
          <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
            <span className="block font-playfair italic text-4xl md:text-5xl lg:text-6xl">SK Hynix</span>
            <span className="block font-semibold text-3xl md:text-4xl lg:text-5xl -mt-1">Analytics</span>
          </h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="7D Change" value={stats?.pct ?? '-'} sub="SKHX / USDC" accent delay="0.3s" />
            <StatCard label="SpaceX Precedent" value="+184.3%" sub="pre-IPO comp" delay="0.4s" />
            <StatCard label="Cerebras Precedent" value="+92.7%" sub="pre-IPO comp" delay="0.5s" />
            <StatCard label="Sector" value="Memory" sub="DRAM · NAND · HBM3" delay="0.6s" />
          </div>
          <div className="hero-anim hero-fade rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6" style={{ animationDelay: '0.5s' }}>
            <p className="text-white font-semibold text-base mb-2">Deeper analytics</p>
            <p className="text-white/50 text-xs">For full order flow, liquidations, and funding across all HIP-3 markets, use Hyperliquid's own stats dashboard.</p>
            <button
              onClick={() => window.open('https://stats.hyperliquid.xyz', '_blank')}
              className="mt-3 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-5 py-2 rounded-full transition-all"
            >
              Open Hyperliquid Stats ↗
            </button>
          </div>
        </div>
      )}

      {activeTab === 'Docs' && (
        <div className="hero-anim hero-reveal flex flex-col gap-5" style={{ animationDelay: '0.2s' }}>
          <h1 className="text-white leading-none" style={{ letterSpacing: '-0.05em' }}>
            <span className="block font-playfair italic text-4xl md:text-5xl lg:text-6xl">SK Hynix</span>
            <span className="block font-semibold text-3xl md:text-4xl lg:text-5xl -mt-1">Docs & About</span>
          </h1>
          <div className="hero-anim hero-fade rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 flex flex-col gap-4" style={{ animationDelay: '0.3s' }}>
            <div>
              <p className="text-white font-semibold text-base mb-1">What is $SKHX?</p>
              <p className="text-white/50 text-xs leading-relaxed">A synthetic pre-IPO perpetual market tracking SK Hynix ahead of its expected Nasdaq debut, listed via Hyperliquid's HIP-3 framework. Price data streams live from GoldRush.</p>
            </div>
            <div>
              <p className="text-white font-semibold text-base mb-1">Hyperliquid Docs</p>
              <button
                onClick={() => window.open('https://hyperliquid.gitbook.io/hyperliquid-docs', '_blank')}
                className="text-[#e8702a] text-xs font-semibold hover:underline"
              >
                hyperliquid.gitbook.io/hyperliquid-docs ↗
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
        <div className="hero-anim hero-fade flex items-center justify-between text-[10px] text-white/20" style={{ animationDelay: '0.9s' }}>
          <p>Data via GoldRush · Hyperliquid HyperCore Mainnet · ~7 day rolling window</p>
          <p>Not financial advice. Pre-IPO perps carry significant risk.</p>
        </div>
      </div>
    </div>
  )
}
