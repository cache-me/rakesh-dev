'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

interface Room {
  code: string
  board: string[]
  turn: 'X' | 'O'
  players: { X: string; O: string | null }
  winner: string | null
}

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function detectLocalWinner(b: string[]): string | null {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]
  return b.every(Boolean) ? 'DRAW' : null
}

export function MultiplayerArena({ soundOn }: { soundOn: boolean; rival: string }) {
  const [mode, setMode] = useState<'online' | 'local'>('online')
  const [playerName, setPlayerName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [room, setRoom] = useState<Room | null>(null)
  const [mySymbol, setMySymbol] = useState<'X' | 'O' | null>(null)
  const [err, setErr] = useState('')

  // Local 2-player state
  const [localBoard, setLocalBoard] = useState<string[]>(() => Array(9).fill(''))
  const [localTurn, setLocalTurn] = useState<'X' | 'O'>('X')
  const [localScores, setLocalScores] = useState({ X: 0, O: 0 })
  const localWinner = detectLocalWinner(localBoard)

  useEffect(() => {
    if (mode !== 'online' || !room) return
    const timer = window.setInterval(() => {
      fetch(`/api/games/rooms?code=${room.code}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { room?: Room } | null) => {
          if (d?.room) setRoom(d.room)
        })
        .catch(() => {})
    }, 900)
    return () => window.clearInterval(timer)
  }, [mode, room])

  const createRoom = async () => {
    sfx.click(soundOn)
    setErr('')
    const res = await fetch('/api/games/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'create', name: playerName || 'Player 1' }),
    })
    const d = (await res.json()) as { room?: Room; symbol?: 'X' | 'O'; error?: string }
    if (d.room && d.symbol) {
      setRoom(d.room)
      setMySymbol(d.symbol)
    } else setErr(d.error || 'Could not create room')
  }

  const joinRoom = async () => {
    sfx.click(soundOn)
    setErr('')
    const res = await fetch('/api/games/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'join', code: joinCode, name: playerName || 'Player 2' }),
    })
    const d = (await res.json()) as { room?: Room; symbol?: 'X' | 'O'; error?: string }
    if (d.room && d.symbol) {
      setRoom(d.room)
      setMySymbol(d.symbol)
    } else setErr(d.error || 'Room not found')
  }

  const sendOnlineMove = async (idx: number) => {
    if (!room || !mySymbol || room.winner || room.turn !== mySymbol || room.board[idx]) return
    sfx.click(soundOn)
    const res = await fetch('/api/games/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'move', code: room.code, index: idx, symbol: mySymbol }),
    })
    const d = (await res.json()) as { room?: Room }
    if (d.room) setRoom(d.room)
  }

  const rematchOnline = async () => {
    if (!room) return
    sfx.click(soundOn)
    const res = await fetch('/api/games/rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'rematch', code: room.code }),
    })
    const d = (await res.json()) as { room?: Room }
    if (d.room) setRoom(d.room)
  }

  const playLocal = (idx: number) => {
    if (localWinner || localBoard[idx]) return
    sfx.click(soundOn)
    const next = [...localBoard]
    next[idx] = localTurn
    setLocalBoard(next)
    const w = detectLocalWinner(next)
    if (w === 'X' || w === 'O') setLocalScores((s) => ({ ...s, [w]: s[w] + 1 }))
    else setLocalTurn(localTurn === 'X' ? 'O' : 'X')
  }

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
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your nickname (optional)"
              className="font-mori w-full rounded-xl border border-[#9BA1A5]/35 px-3.5 py-2 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
            />
            <button
              type="button"
              onClick={() => void createRoom()}
              className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515]"
            >
              Create Online Room →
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
            <p className="font-mono-code text-[10px] text-[#9BA1A5]">
              Tip: Open /playground in a 2nd tab & join with the room code to play live!
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
              <span className="font-mono-code text-xs text-[#2D6DC4]">
                ROOM: <strong className="rounded bg-[#FAD13B] px-1.5 py-0.5 text-[#151515]">{room.code}</strong> · You: <strong>{mySymbol}</strong>
              </span>
              <span className="font-mono-code text-[11px] text-[#9BA1A5]">
                {room.winner
                  ? room.winner === 'DRAW'
                    ? 'Draw!'
                    : `${room.winner} Wins! 🎉`
                  : !room.players.O
                    ? 'Waiting for Player 2…'
                    : room.turn === mySymbol
                      ? 'Your turn!'
                      : `Waiting for ${room.turn}…`}
              </span>
            </div>

            <div className="mx-auto grid max-w-[270px] grid-cols-3 gap-2.5">
              {room.board.map((cell, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => void sendOnlineMove(i)}
                  className={cn(
                    'font-writer flex aspect-square cursor-pointer items-center justify-center rounded-xl border-2 text-4xl font-bold transition-all',
                    cell === 'X'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                      : cell === 'O'
                        ? 'border-[#FAD13B] bg-amber-50 text-amber-500'
                        : 'border-[#2D6DC4]/25 bg-white hover:border-[#2D6DC4]',
                  )}
                >
                  {cell}
                </button>
              ))}
            </div>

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
                  setMySymbol(null)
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
              X (Green): <strong>{localScores.X}</strong> · O (Yellow): <strong>{localScores.O}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setLocalBoard(Array(9).fill(''))
                setLocalTurn('X')
              }}
              className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
            >
              Next Round
            </button>
          </div>
          <p className="font-mono-code mb-3 text-xs text-[#2D6DC4]">
            {localWinner ? (localWinner === 'DRAW' ? 'Draw!' : `Player ${localWinner} Wins! 🎉`) : `Player ${localTurn}'s turn`}
          </p>
          <div className="mx-auto grid max-w-[270px] grid-cols-3 gap-2.5">
            {localBoard.map((cell, i) => (
              <button
                key={i}
                type="button"
                onClick={() => playLocal(i)}
                className={cn(
                  'font-writer flex aspect-square cursor-pointer items-center justify-center rounded-xl border-2 text-4xl font-bold transition-all',
                  cell === 'X'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                    : cell === 'O'
                      ? 'border-[#FAD13B] bg-amber-50 text-amber-500'
                      : 'border-[#2D6DC4]/25 bg-white hover:border-[#2D6DC4]',
                )}
              >
                {cell}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
