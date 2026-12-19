import { NextResponse } from 'next/server'

import { DICE_MAX_PLAYERS, holdTurn, newDiceState, rollDie, startDiceGame, type DiceState } from '@/lib/games/dice'

interface DiceRoom extends DiceState {
  code: string
  updatedAt: number
}

const rooms = new Map<string, DiceRoom>()
const ROOM_TTL_MS = 3 * 60 * 60 * 1000

function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

function save(code: string, state: DiceState): DiceRoom {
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
      action?: 'create' | 'join' | 'start' | 'roll' | 'hold' | 'rematch'
      code?: string
      name?: string
      player?: number
    }

    if (body.action === 'create') {
      const now = Date.now()
      for (const [key, r] of rooms) if (now - r.updatedAt > ROOM_TTL_MS) rooms.delete(key)

      let code = makeCode()
      while (rooms.has(code)) code = makeCode()
      const room = save(code, newDiceState([(body.name || 'Player 1').slice(0, 24)]))
      return NextResponse.json({ room, player: 0 }, { status: 201 })
    }

    const code = (body.code || '').trim().toUpperCase()
    const room = rooms.get(code)
    if (!room) return NextResponse.json({ error: 'Room not found. Check the 4-letter code.' }, { status: 404 })

    const player = Number(body.player)

    switch (body.action) {
      case 'join': {
        if (room.started) return NextResponse.json({ error: 'Game already started in this room.' }, { status: 409 })
        if (room.players.length >= DICE_MAX_PLAYERS) {
          return NextResponse.json({ error: `Room is full (${DICE_MAX_PLAYERS} players max).` }, { status: 409 })
        }
        const name = (body.name || `Player ${room.players.length + 1}`).slice(0, 24)
        const updated = save(code, { ...room, players: [...room.players, { name, score: 0 }] })
        return NextResponse.json({ room: updated, player: updated.players.length - 1 })
      }
      case 'start':
        if (player !== 0 || room.players.length < 2) return NextResponse.json({ room })
        return NextResponse.json({ room: save(code, startDiceGame(room)) })
      case 'roll':
        return NextResponse.json({ room: save(code, rollDie(room, player)) })
      case 'hold':
        return NextResponse.json({ room: save(code, holdTurn(room, player)) })
      case 'rematch':
        if (room.winner === null) return NextResponse.json({ room })
        return NextResponse.json({ room: save(code, startDiceGame(room)) })
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch {
    return NextResponse.json({ error: 'Room error' }, { status: 500 })
  }
}
