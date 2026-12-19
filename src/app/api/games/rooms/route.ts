import { NextResponse } from 'next/server'

interface Room {
  code: string
  board: string[]
  turn: 'X' | 'O'
  players: { X: string; O: string | null }
  winner: string | null
  updatedAt: number
}

const rooms = new Map<string, Room>()

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function detectWinner(board: string[]): string | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  return board.every(Boolean) ? 'DRAW' : null
}

function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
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
      action?: 'create' | 'join' | 'move' | 'rematch'
      code?: string
      name?: string
      index?: number
      symbol?: 'X' | 'O'
    }

    if (body.action === 'create') {
      let code = makeCode()
      while (rooms.has(code)) code = makeCode()
      const room: Room = {
        code,
        board: Array(9).fill(''),
        turn: 'X',
        players: { X: (body.name || 'Player 1').slice(0, 24), O: null },
        winner: null,
        updatedAt: Date.now(),
      }
      rooms.set(code, room)
      return NextResponse.json({ room, symbol: 'X' }, { status: 201 })
    }

    const code = (body.code || '').trim().toUpperCase()
    const room = rooms.get(code)
    if (!room) return NextResponse.json({ error: 'Room not found. Check the 4-letter code.' }, { status: 404 })

    if (body.action === 'join') {
      if (!room.players.O) {
        room.players.O = (body.name || 'Player 2').slice(0, 24)
        room.updatedAt = Date.now()
      }
      return NextResponse.json({ room, symbol: 'O' })
    }

    if (body.action === 'move') {
      const idx = Number(body.index)
      const sym = body.symbol
      if (room.winner || sym !== room.turn || idx < 0 || idx > 8 || room.board[idx]) {
        return NextResponse.json({ room })
      }
      room.board[idx] = sym
      room.winner = detectWinner(room.board)
      if (!room.winner) room.turn = sym === 'X' ? 'O' : 'X'
      room.updatedAt = Date.now()
      return NextResponse.json({ room })
    }

    if (body.action === 'rematch') {
      room.board = Array(9).fill('')
      room.turn = 'X'
      room.winner = null
      room.updatedAt = Date.now()
      return NextResponse.json({ room })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Room error' }, { status: 500 })
  }
}
