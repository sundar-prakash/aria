import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { clientLogger } from '@/lib/client-logger'

/**
 * Hook to manage network latency and speed checks.
 */
export function useNetworkCheck() {
  const [networkChecked, setNetworkChecked] = useState(false)
  const [networkLoading, setNetworkLoading] = useState(false)
  const [latency, setLatency] = useState<number | null>(null)
  const [downloadSpeed, setDownloadSpeed] = useState<number | null>(null)

  const checkNetwork = useCallback(async () => {
    setNetworkLoading(true)
    setNetworkChecked(false)
    setLatency(null)
    setDownloadSpeed(null)

    try {
      const latencies: number[] = []
      for (let i = 0; i < 3; i++) {
        const start = performance.now()
        const res = await fetch(`/api/network-check?ping=true&t=${Date.now()}`)
        if (!res.ok) throw new Error('Ping request failed')
        await res.json()
        const duration = performance.now() - start
        latencies.push(duration)
      }
      const avgLatency = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      setLatency(avgLatency)

      const start = performance.now()
      const res = await fetch(`/api/network-check?t=${Date.now()}`)
      if (!res.ok) throw new Error('Speed test payload request failed')
      const blob = await res.blob()
      const duration = (performance.now() - start) / 1000
      
      const sizeInBits = blob.size * 8
      const bps = sizeInBits / duration
      const mbps = parseFloat((bps / 1000000).toFixed(2))
      setDownloadSpeed(mbps)

      setNetworkChecked(true)
      
      if (avgLatency > 250 || mbps < 1.5) {
        toast.warning(`Network connectivity is sub-optimal (Latency: ${avgLatency}ms, Speed: ${mbps} Mbps).`)
      } else {
        toast.success('Network speed and latency verified successfully!')
      }
    } catch (err) {
      clientLogger.error('Network check failed', err)
      toast.error('Network verification failed. Please check your internet connection.')
    } finally {
      setNetworkLoading(false)
    }
  }, [])

  return {
    networkChecked,
    networkLoading,
    latency,
    downloadSpeed,
    checkNetwork,
  }
}
