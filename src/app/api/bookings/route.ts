import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string
      email?: string
      date?: string
      slot?: string
      timezone?: string
      topic?: string
    }

    const name = (body.name ?? '').trim().slice(0, 80)
    const email = (body.email ?? '').trim().slice(0, 120)
    const date = (body.date ?? '').trim().slice(0, 30)
    const slot = (body.slot ?? '').trim().slice(0, 30)
    const timezone = (body.timezone ?? 'IST').trim().slice(0, 40)
    const topic = (body.topic ?? '15-min Intro Call').trim().slice(0, 200)

    if (!name || !email.includes('@') || !date || !slot) {
      return NextResponse.json({ error: 'Please fill in your name, email, date, and time slot.' }, { status: 400 })
    }

    const payload = await getPayload({ config })
    const pool = (payload.db as unknown as { pool?: { query: (sql: string, params?: unknown[]) => Promise<{ rows: { id: number }[] }> } }).pool
    if (pool) {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS portfolio_call_bookings (
          id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(140) NOT NULL,
          call_date VARCHAR(40) NOT NULL,
          call_slot VARCHAR(40) NOT NULL,
          timezone VARCHAR(50) DEFAULT 'IST',
          topic TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `)
      await pool.query(
        'INSERT INTO portfolio_call_bookings (name, email, call_date, call_slot, timezone, topic) VALUES ($1, $2, $3, $4, $5, $6)',
        [name, email, date, slot, timezone, topic],
      )
    }

    return NextResponse.json({ ok: true, booking: { name, email, date, slot, timezone, topic } }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Could not book call slot right now.' }, { status: 500 })
  }
}
