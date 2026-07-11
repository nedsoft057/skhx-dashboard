import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

def sub(pattern, repl, content, label):
    new_content, n = re.subn(pattern, repl, content, count=1, flags=re.DOTALL)
    print(f"{label}: {n} replacement(s)")
    return new_content

content = sub(r"import \{ useMemo \} from 'react'",
    "import { useMemo, useState } from 'react'", content, "import")

content = sub(r"(const \{ spcxCandles, cbrsCandles \} = useSnapshot\(API_KEY\))",
    r"\1\n  const [activeTab, setActiveTab] = useState('Pre-IPO')", content, "state")

content = sub(
    r"\{\['Pre-IPO', 'Perps', 'Analytics', 'Docs'\]\.map\(\(item, i\) => \(.*?\)\)\}",
    """{['Pre-IPO', 'Perps', 'Analytics', 'Docs'].map((item, i) => (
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
        ))}""", content, "nav pills")

content = sub(
    r'<button className="hidden md:block bg-\[#e8702a\] hover:bg-\[#d2611f\] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all hover:scale-\[1\.03\] active:scale-95">\s*Trade \$SKHX\s*</button>',
    '''<button
          onClick={() => window.open('https://app.hyperliquid.xyz/trade/SKHX', '_blank')}
          className="hidden md:block bg-[#e8702a] hover:bg-[#d2611f] text-white text-xs font-semibold px-5 py-2 rounded-full transition-all hover:scale-[1.03] active:scale-95"
        >
          Trade $SKHX
        </button>''', content, "trade button")

content = content.replace("{/* Header */}", "{activeTab === 'Pre-IPO' && (\n      {/* Header */}", 1)

new_tabs = """)}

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

      {/* Footer */}"""

content = content.replace("{/* Footer */}", new_tabs, 1)

with open('src/App.tsx', 'w') as f:
    f.write(content)

print("Done.")
