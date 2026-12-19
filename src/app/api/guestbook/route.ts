import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'

export interface GuestbookEntry {
  id: number
  name: string
  role: string
  message: string
  emoji: string
  created_at: string
}

const SEED_ENTRIES: Omit<GuestbookEntry, 'id' | 'created_at'>[] = [
  {
    name: 'Priya Nair',
    role: 'Engineering Manager',
    message: 'Loved the interactive architecture diagrams and JD Match analyzer — super easy to evaluate technical depth.',
    emoji: '🚀',
  },
  {
    name: 'Arjun Mehta',
    role: 'Staff Engineer',
    message: 'The Cmd+K palette + 90s Bollywood player combo is genius. Cleanest Next.js portfolio I have seen this year.',
    emoji: '⚡',
  },
]

async function getPool() {
  const payload = await getPayload({ config })
  return (payload.db as unknown as { pool?: { query: (sql: string, params?: unknown[]) => Promise<{ rows: GuestbookEntry[] }> } }).pool
}

async function ensureTable(pool: NonNullable<Awaited<ReturnType<typeof getPool>>>) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio_guestbook (
      id SERIAL PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      role VARCHAR(80) DEFAULT 'Visitor',
      message TEXT NOT NULL,
      emoji VARCHAR(12) DEFAULT '✨',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `)
  const { rows } = await pool.query('SELECT id FROM portfolio_guestbook LIMIT 1')
  if (rows.length === 0) {
    for (const s of SEED_ENTRIES) {
      await pool.query(
        'INSERT INTO portfolio_guestbook (name, role, message, emoji) VALUES ($1, $2, $3, $4)',
        [s.name, s.role, s.message, s.emoji],
      )
    }
  }
}

export async function GET() {
  try {
    const pool = await getPool()
    if (!pool) return NextResponse.json({ entries: [] })
    await ensureTable(pool)
    const { rows } = await pool.query(
      'SELECT id, name, role, message, emoji, created_at FROM portfolio_guestbook ORDER BY created_at DESC LIMIT 24',
    )
    return NextResponse.json({ entries: rows })
  } catch {
    return NextResponse.json({ entries: [] })
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { name?: string; role?: string; message?: string; emoji?: string }
    const name = (body.name ?? '').trim().slice(0, 60)
    const role = (body.role ?? 'Visitor').trim().slice(0, 60) || 'Visitor'
    const message = (body.message ?? '').trim().slice(0, 280)
    const emoji = (body.emoji ?? '✨').trim().slice(0, 8) || '✨'

    if (name.length < 2 || message.length < 5) {
      return NextResponse.json({ error: 'Please enter your name and a short note (min 5 characters).' }, { status: 400 })
    }

    const pool = await getPool()
    if (!pool) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 })
    }
    await ensureTable(pool)
    const { rows } = await pool.query(
      'INSERT INTO portfolio_guestbook (name, role, message, emoji) VALUES ($1, $2, $3, $4) RETURNING id, name, role, message, emoji, created_at',
      [name, role, message, emoji],
    )
    return NextResponse.json({ entry: rows[0] }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Could not save guestbook note.' }, { status: 500 })
  }
}
