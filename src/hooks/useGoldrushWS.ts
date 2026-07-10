import { useEffect, useRef, useState, useCallback } from 'react'

export interface Candle {
  pair_address: string
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume: number
  volume_usd: number
}

export type WSStatus = 'connecting' | 'live' | 'disconnected' | 'error'

const WS_URL = 'wss://streaming.goldrushdata.com/graphql'
const PAIR = 'xyz:SKHX-USDC'
const SUBSCRIPTION = `
  subscription {
    ohlcvCandlesForPair(
      chain_name: HYPERCORE_MAINNET
      pair_addresses: ["${PAIR}"]
      interval: ONE_HOUR
      timeframe: SEVEN_DAYS
    ) {
      pair_address
      timestamp
      open
      high
      low
      close
      volume
      volume_usd
    }
  }
`

export function useGoldrushWS(apiKey: string) {
  const [candles, setCandles] = useState<Candle[]>([])
  const [status, setStatus] = useState<WSStatus>('connecting')
  const wsRef = useRef<WebSocket | null>(null)
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retryCount = useRef(0)
  const mounted = useRef(true)

  const connect = useCallback(() => {
    if (!apiKey || apiKey === 'YOUR_KEY_HERE') {
      setStatus('error')
      return
    }

    setStatus('connecting')
    const ws = new WebSocket(WS_URL, 'graphql-transport-ws')
    wsRef.current = ws

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'connection_init',
        payload: { GOLDRUSH_API_KEY: apiKey }
      }))
    }

    ws.onmessage = (e) => {
      let msg: any
      try { msg = JSON.parse(e.data) } catch { return }

      if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }))
        return
      }
      if (msg.type === 'connection_ack') {
        retryCount.current = 0
        ws.send(JSON.stringify({
          id: '1',
          type: 'subscribe',
          payload: { query: SUBSCRIPTION }
        }))
        return
      }
      if (msg.type === 'next' && msg.payload?.data?.ohlcvCandlesForPair) {
        const incoming: Candle[] = msg.payload.data.ohlcvCandlesForPair
        if (incoming.length > 0) {
          setStatus('live')
          setCandles(prev => {
            const map = new Map(prev.map(c => [c.timestamp, c]))
            incoming.forEach(c => map.set(c.timestamp, c))
            return Array.from(map.values()).sort((a, b) => a.timestamp - b.timestamp)
          })
        }
      }
      if (msg.type === 'error') {
        setStatus('error')
      }
    }

    ws.onclose = () => {
      if (!mounted.current) return
      setStatus('disconnected')
      const delay = Math.min(1000 * 2 ** retryCount.current, 30000)
      retryCount.current++
      retryRef.current = setTimeout(connect, delay)
    }

    ws.onerror = () => setStatus('error')
  }, [apiKey])

  useEffect(() => {
    mounted.current = true
    connect()
    return () => {
      mounted.current = false
      if (retryRef.current) clearTimeout(retryRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  return { candles, status }
}
