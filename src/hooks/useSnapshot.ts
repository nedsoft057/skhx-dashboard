import { useEffect, useState } from 'react'

export interface SnapshotCandle {
  t: string; T: string; s: string; i: string
  o: string; h: string; l: string; c: string
  v: string; n: string
}

const BASE = 'https://hypercore.goldrushdata.com/info'

async function fetchSnapshot(
  coin: string,
  apiKey: string,
  daysBack = 30
): Promise<SnapshotCandle[]> {
  const now = Date.now()
  const start = now - daysBack * 24 * 60 * 60 * 1000
  const res = await fetch(BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      type: 'candleSnapshot',
      req: { coin, interval: '1h', startTime: start, endTime: now },
    }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  return Array.isArray(data) ? data : data.candles ?? []
}

export function useSnapshot(apiKey: string) {
  const [spcxCandles, setSpcxCandles] = useState<SnapshotCandle[]>([])
  const [cbrsCandles, setCbrsCandles] = useState<SnapshotCandle[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!apiKey || apiKey === 'YOUR_KEY_HERE') return
    Promise.allSettled([
      fetchSnapshot('xyz:SPCX', apiKey),
      fetchSnapshot('xyz:CBRS', apiKey),
    ]).then(([spcx, cbrs]) => {
      if (spcx.status === 'fulfilled') setSpcxCandles(spcx.value)
      if (cbrs.status === 'fulfilled') setCbrsCandles(cbrs.value)
      setLoading(false)
    })
  }, [apiKey])

  return { spcxCandles, cbrsCandles, loading }
}
