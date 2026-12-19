'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

const ROWS = 6
const COLS = 7

interface C4Room {
  code: string
  board: number[][]
  turn: 1 | 2
  players: { p1: string; p2: string | null }
  winner: number | 'DRAW' | null
}

function emptyBoard(): number[][] {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0))
}

function checkLocalWin(b: number[][], p: number): boolean {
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

export function MultiplayerConnectFour({ soundOn }: { soundOn: boolean; rival: string }) {
  const [mode, setMode] = useState<'online' | 'local'>('online')
  const [name, setName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [room, setRoom] = useState<C4Room | null>(null)
  const [myPlayer, setMyPlayer] = useState<1 | 2 | null>(null)
  const [err, setErr] = useState('')

  // Local 2P state
  const [localBoard, setLocalBoard] = useState<number[][]>(() => emptyBoard())
  const [localTurn, setLocalTurn] = useState<1 | 2>(1)
  const [localWinner, setLocalWinner] = useState<number | 'DRAW' | null>(null)

  useEffect(() => {
    if (mode !== 'online' || !room) return
    const timer = window.setInterval(() => {
      fetch(`/api/games/c4-rooms?code=${room.code}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { room?: C4Room } | null) => {
          if (d?.room) setRoom(d.room)
        })
        .catch(() => {})
    }, 900)
    return () => window.clearInterval(timer)
  }, [mode, room])

  const createRoom = async () => {
    sfx.click(soundOn)
    setErr('')
    const res = await fetch('/api/games/c4-rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'create', name: name || 'Player 1' }),
    })
    const d = (await res.json()) as { room?: C4Room; player?: 1 | 2; error?: string }
    if (d.room && d.player) {
      setRoom(d.room)
      setMyPlayer(d.player)
    } else setErr(d.error || 'Could not create room')
  }

  const joinRoom = async () => {
    sfx.click(soundOn)
    setErr('')
    const res = await fetch('/api/games/c4-rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'join', code: joinCode, name: name || 'Player 2' }),
    })
    const d = (await res.json()) as { room?: C4Room; player?: 1 | 2; error?: string }
    if (d.room && d.player) {
      setRoom(d.room)
      setMyPlayer(d.player)
    } else setErr(d.error || 'Room not found')
  }

  const dropOnline = async (col: number) => {
    if (!room || !myPlayer || room.winner || room.turn !== myPlayer) return
    sfx.click(soundOn)
    const res = await fetch('/api/games/c4-rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'move', code: room.code, col, player: myPlayer }),
    })
    const d = (await res.json()) as { room?: C4Room }
    if (d.room) setRoom(d.room)
  }

  const rematchOnline = async () => {
    if (!room) return
    sfx.click(soundOn)
    const res = await fetch('/api/games/c4-rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'rematch', code: room.code }),
    })
    const d = (await res.json()) as { room?: C4Room }
    if (d.room) setRoom(d.room)
  }

  const dropLocal = (col: number) => {
    if (localWinner) return
    let targetRow = -1
    for (let r = ROWS - 1; r >= 0; r--) if (localBoard[r][col] === 0) { targetRow = r; break }
    if (targetRow === -1) return
    sfx.click(soundOn)
    const next = localBoard.map((row) => [...row])
    next[targetRow][col] = localTurn
    setLocalBoard(next)
    if (checkLocalWin(next, localTurn)) setLocalWinner(localTurn)
    else if (next[0].every((v) => v !== 0)) setLocalWinner('DRAW')
    else setLocalTurn(localTurn === 1 ? 2 : 1)
  }

  const renderGrid = (b: number[][], onDrop: (col: number) => void) => (
    <div className="mx-auto grid max-w-[360px] grid-cols-7 gap-2 rounded-2xl border-2 border-[#2D6DC4] bg-[#151515] p-3">
      {b.map((row, r) =>
        row.map((cell, c) => (
          <button
            key={`${r}-${c}`}
            type="button"
            onClick={() => onDrop(c)}
            aria-label={`Drop in column ${c + 1}`}
            className={cn(
              'aspect-square cursor-pointer rounded-full border-2 transition-transform hover:scale-105',
              cell === 1
                ? 'border-emerald-400 bg-emerald-500'
                : cell === 2
                  ? 'border-[#FAD13B] bg-[#FAD13B]'
                  : 'border-white/10 bg-white/10 hover:bg-white/25',
            )}
          />
        )),
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-4 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode('online')}
          className={cn(
            'font-mono-code cursor-pointer rounded-full border px-4 py-1.5 text-xs uppercase',
            mode === 'online' ? 'border-[#2D6DC4] bg-[#2D6DC4] text-white' : 'border-[#2D6DC4]/30 text-[#2D6DC4]',
          )}
        >
          🌐 Online Room
        </button>
        <button
          type="button"
          onClick={() => setMode('local')}
          className={cn(
            'font-mono-code cursor-pointer rounded-full border px-4 py-1.5 text-xs uppercase',
            mode === 'local' ? 'border-[#2D6DC4] bg-[#2D6DC4] text-white' : 'border-[#2D6DC4]/30 text-[#2D6DC4]',
          )}
        >
          👥 Pass & Play (2P)
        </button>
      </div>

      {mode === 'online' ? (
        !room ? (
          <div className="space-y-3 rounded-2xl border border-[#2D6DC4]/20 bg-white p-5">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your nickname (optional)"
              className="font-mori w-full rounded-xl border border-[#9BA1A5]/35 px-3.5 py-2 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
            />
            <button
              type="button"
              onClick={() => void createRoom()}
              className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515]"
            >
              Create Connect Four Room →
            </button>
            <div className="flex gap-2 pt-2">
              <input
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="4-letter code"
                maxLength={4}
                className="font-mono-code flex-1 rounded-xl border border-[#9BA1A5]/35 px-3.5 py-2 text-center text-sm uppercase tracking-widest text-[#151515] outline-none focus:border-[#2D6DC4]"
              />
              <button
                type="button"
                onClick={() => void joinRoom()}
                className="font-mori-semibold cursor-pointer rounded-xl bg-[#2D6DC4] px-5 py-2 text-xs uppercase text-white"
              >
                Join
              </button>
            </div>
            {err && <p className="font-mono-code text-xs text-rose-600">{err}</p>}
          </div>
        ) : (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
              <span className="font-mono-code text-xs text-[#2D6DC4]">
                ROOM: <strong className="rounded bg-[#FAD13B] px-1.5 py-0.5 text-[#151515]">{room.code}</strong> · You:{' '}
                <strong>{myPlayer === 1 ? 'Green' : 'Yellow'}</strong>
              </span>
              <span className="font-mono-code text-[11px] text-[#9BA1A5]">
                {room.winner
                  ? room.winner === 'DRAW'
                    ? 'Draw!'
                    : `${room.winner === 1 ? 'Green' : 'Yellow'} Wins! 🎉`
                  : !room.players.p2
                    ? 'Waiting for Player 2…'
                    : room.turn === myPlayer
                      ? 'Your turn!'
                      : 'Opponent’s turn…'}
              </span>
            </div>
            {renderGrid(room.board, (c) => void dropOnline(c))}
            <div className="mt-4 flex justify-center gap-2">
              {room.winner && (
                <button
                  type="button"
                  onClick={() => void rematchOnline()}
                  className="font-mori-semibold cursor-pointer rounded-lg bg-[#FAD13B] px-4 py-2 text-xs uppercase text-[#151515]"
                >
                  Rematch
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setRoom(null)
                  setMyPlayer(null)
                }}
                className="font-mono-code cursor-pointer rounded-lg border border-[#2D6DC4]/30 px-4 py-2 text-xs text-[#2D6DC4]"
              >
                Leave Room
              </button>
            </div>
          </div>
        )
      ) : (
        <div>
          <div className="mb-3 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
            <span className="font-mono-code text-xs text-[#2D6DC4]">
              {localWinner
                ? localWinner === 'DRAW'
                  ? 'Draw!'
                  : `${localWinner === 1 ? 'Player 1 (Green)' : 'Player 2 (Yellow)'} Wins! 🎉`
                : `Turn: ${localTurn === 1 ? 'Player 1 (Green)' : 'Player 2 (Yellow)'}`}
            </span>
            <button
              type="button"
              onClick={() => {
                setLocalBoard(emptyBoard())
                setLocalTurn(1)
                setLocalWinner(null)
              }}
              className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
            >
              Reset
            </button>
          </div>
          {renderGrid(localBoard, dropLocal)}
        </div>
      )}
    </div>
  )
}
