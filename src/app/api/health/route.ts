import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'

const startedAt = Date.now()

export async function GET() {
  const t0 = Date.now()
  let dbStatus: 'ok' | 'degraded' = 'ok'
  let dbLatencyMs = 0

  try {
    const payload = await getPayload({ config })
    const pool = (payload.db as unknown as { pool?: { query: (sql: string) => Promise<unknown> } }).pool
    if (pool) {
      await pool.query('SELECT 1')
    }
    dbLatencyMs = Date.now() - t0
  } catch {
    dbStatus = 'degraded'
    dbLatencyMs = Date.now() - t0
  }

  return NextResponse.json({
    status: dbStatus === 'ok' ? 'operational' : 'degraded',
    db: { status: dbStatus, latencyMs: dbLatencyMs },
    uptimeSec: Math.floor((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
  })
}
