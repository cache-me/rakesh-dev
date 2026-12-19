import { NextResponse } from 'next/server'

const ROWS = 6
const COLS = 7

interface C4Room {
  code: string
  board: number[][] // 0 = empty, 1 = P1 (Green), 2 = P2 (Yellow)
  turn: 1 | 2
  players: { p1: string; p2: string | null }
  winner: number | 'DRAW' | null
  updatedAt: number
}

const rooms = new Map<string, C4Room>()

function emptyBoard(): number[][] {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0))
}

function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

function checkWin(b: number[][], p: number): boolean {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (b[r][c] !== p) continue
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        let count = 1
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k
          const nc = c + dc * k
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && b[nr][nc] === p) count++
        }
        if (count === 4) return true
      }
    }
  }
  return false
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
      col?: number
      player?: 1 | 2
    }

    if (body.action === 'create') {
      let code = makeCode()
      while (rooms.has(code)) code = makeCode()
      const room: C4Room = {
        code,
        board: emptyBoard(),
        turn: 1,
        players: { p1: (body.name || 'Player 1').slice(0, 24), p2: null },
        winner: null,
        updatedAt: Date.now(),
      }
      rooms.set(code, room)
      return NextResponse.json({ room, player: 1 }, { status: 201 })
    }

    const code = (body.code || '').trim().toUpperCase()
    const room = rooms.get(code)
    if (!room) return NextResponse.json({ error: 'Room not found. Check the 4-letter code.' }, { status: 404 })

    if (body.action === 'join') {
      if (!room.players.p2) {
        room.players.p2 = (body.name || 'Player 2').slice(0, 24)
        room.updatedAt = Date.now()
      }
      return NextResponse.json({ room, player: 2 })
    }

    if (body.action === 'move') {
      const col = Number(body.col)
      const p = body.player
      if (room.winner || p !== room.turn || col < 0 || col >= COLS) {
        return NextResponse.json({ room })
      }
      let targetRow = -1
      for (let r = ROWS - 1; r >= 0; r--) {
        if (room.board[r][col] === 0) {
          targetRow = r
          break
        }
      }
      if (targetRow === -1) return NextResponse.json({ room })
      room.board[targetRow][col] = p
      if (checkWin(room.board, p)) {
        room.winner = p
      } else if (room.board[0].every((v) => v !== 0)) {
        room.winner = 'DRAW'
      } else {
        room.turn = p === 1 ? 2 : 1
      }
      room.updatedAt = Date.now()
      return NextResponse.json({ room })
    }

    if (body.action === 'rematch') {
      room.board = emptyBoard()
      room.turn = 1
      room.winner = null
      room.updatedAt = Date.now()
      return NextResponse.json({ room })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Room error' }, { status: 500 })
  }
}
