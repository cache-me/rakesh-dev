'use client'

import { useEffect, useState } from 'react'

interface HealthData {
  status: 'operational' | 'degraded'
  db: { status: string; latencyMs: number }
}

export function SystemHealthBadge() {
  const [health, setHealth] = useState<HealthData | null>(null)
  const [loadMs, setLoadMs] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    fetch('/api/health')
      .then((r) => r.json())
      .then((d: HealthData) => {
        if (active) setHealth(d)
      })
      .catch(() => {})

    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (nav && nav.domContentLoadedEventEnd > 0) {
      setLoadMs(Math.round(nav.domContentLoadedEventEnd))
    }
    return () => {
      active = false
    }
  }, [])

  const ok = !health || health.status === 'operational'

  return (
    <div className="font-mono-code inline-flex flex-wrap items-center gap-3 rounded-full border border-[#9BA1A5]/30 bg-[#F1EFED]/70 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.06em] text-[#151515]/80">
      <span className="inline-flex items-center gap-1.5">
        <span className={`h-2 w-2 rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <span>{ok ? 'All Systems Operational' : 'DB Degraded'}</span>
      </span>
      {health && <span className="text-[#9BA1A5]">· Postgres {health.db.latencyMs}ms</span>}
      {loadMs !== null && <span className="text-[#9BA1A5]">· DOM {loadMs}ms</span>}
    </div>
  )
}
