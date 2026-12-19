import { NextResponse } from 'next/server'

import {
  LUDO_MAX_PLAYERS,
  moveLudoToken,
  newLudoState,
  rollLudoDie,
  startLudoGame,
  type LudoState,
} from '@/lib/games/ludo'

interface LudoRoom extends LudoState {
  code: string
  updatedAt: number
}

const rooms = new Map<string, LudoRoom>()
const ROOM_TTL_MS = 3 * 60 * 60 * 1000

function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

function save(code: string, state: LudoState): LudoRoom {
  const room = { ...state, code, updatedAt: Date.now() }
  rooms.set(code, room)
  return room
}

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get('code')?.trim().toUpperCase() ?? ''
  const room = rooms.get(code)
  if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 })
  return NextResponse.json({ room })
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: 'create' | 'join' | 'start' | 'roll' | 'move' | 'rematch'
      code?: string
      name?: string
      player?: number
      token?: number
    }

    if (body.action === 'create') {
      const now = Date.now()
      for (const [k, r] of rooms) if (now - r.updatedAt > ROOM_TTL_MS) rooms.delete(k)
      let code = makeCode()
      while (rooms.has(code)) code = makeCode()
      const room = save(code, newLudoState([(body.name || 'Player 1').slice(0, 20)]))
      return NextResponse.json({ room, player: 0 }, { status: 201 })
    }

    const code = (body.code || '').trim().toUpperCase()
    const room = rooms.get(code)
    if (!room) return NextResponse.json({ error: 'Room not found. Check the 4-letter code.' }, { status: 404 })

    const player = Number(body.player)

    switch (body.action) {
      case 'join': {
        if (room.started) return NextResponse.json({ error: 'Game already started.' }, { status: 409 })
        if (room.players.length >= LUDO_MAX_PLAYERS) {
          return NextResponse.json({ error: 'Room is full (4 players max).' }, { status: 409 })
        }
        const colors = ['red', 'green', 'yellow', 'blue'] as const
        const idx = room.players.length
        const name = (body.name || `Player ${idx + 1}`).slice(0, 20)
        const updated = save(code, {
          ...room,
          players: [...room.players, { name, color: colors[idx], tokens: [-1, -1, -1, -1] }],
        })
        return NextResponse.json({ room: updated, player: idx })
      }
      case 'start':
        if (player !== 0 || room.players.length < 2) return NextResponse.json({ room })
        return NextResponse.json({ room: save(code, startLudoGame(room)) })
      case 'roll':
        return NextResponse.json({ room: save(code, rollLudoDie(room, player)) })
      case 'move':
        return NextResponse.json({ room: save(code, moveLudoToken(room, player, Number(body.token))) })
      case 'rematch':
        return NextResponse.json({ room: save(code, startLudoGame(room)) })
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch {
    return NextResponse.json({ error: 'Room error' }, { status: 500 })
  }
}
