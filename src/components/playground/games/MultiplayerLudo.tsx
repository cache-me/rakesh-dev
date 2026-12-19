'use client'

import { useEffect, useState } from 'react'

import {
  getMovableTokens,
  LUDO_HOME,
  LUDO_MAX_PLAYERS,
  moveLudoToken,
  newLudoState,
  rollLudoDie,
  SAFE_GLOBAL,
  startLudoGame,
  toGlobalStep,
  type LudoState,
} from '@/lib/games/ludo'
import { cn } from '@/lib/utils'
import { sfx } from '../sound'

interface LudoRoom extends LudoState {
  code: string
}

const COLOR_STYLES = {
  red: { bg: 'bg-rose-500', light: 'bg-rose-100 border-rose-400', text: 'text-rose-700', ring: 'ring-rose-400' },
  green: { bg: 'bg-emerald-500', light: 'bg-emerald-100 border-emerald-400', text: 'text-emerald-700', ring: 'ring-emerald-400' },
  yellow: { bg: 'bg-[#FAD13B]', light: 'bg-amber-100 border-amber-400', text: 'text-amber-800', ring: 'ring-amber-400' },
  blue: { bg: 'bg-[#2D6DC4]', light: 'bg-blue-100 border-blue-400', text: 'text-[#2D6DC4]', ring: 'ring-blue-400' },
}

// 52 outer track coordinates on a 15x15 classic Ludo grid (row, col)
const OUTER_COORDS: [number, number][] = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14], [7, 14], [8, 14],
  [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7], [14, 6],
  [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0], [7, 0], [6, 0],
]

const HOME_LANES: [number, number][][] = [
  [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6]], // Red
  [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]], // Green
  [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8]], // Yellow
  [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7]], // Blue
]

const YARD_SPOTS: [number, number][][] = [
  [[1, 1], [1, 4], [4, 1], [4, 4]],       // Red (top-left)
  [[1, 10], [1, 13], [4, 10], [4, 13]],   // Green (top-right)
  [[10, 10], [10, 13], [13, 10], [13, 13]], // Yellow (bottom-right)
  [[10, 1], [10, 4], [13, 1], [13, 4]],   // Blue (bottom-left)
]

function tokenCoord(playerIdx: number, tokenIdx: number, pos: number): [number, number] {
  if (pos === -1) return YARD_SPOTS[playerIdx][tokenIdx]
  if (pos === LUDO_HOME) return [7, 7]
  if (pos > 50) return HOME_LANES[playerIdx][Math.min(5, pos - 51)]
  const g = toGlobalStep(playerIdx, pos)
  return OUTER_COORDS[g ?? 0]
}

function LudoBoard({
  state,
  me,
  onRoll,
  onMove,
  onRematch,
}: {
  state: LudoState
  me: number | null
  onRoll: () => void
  onMove: (tokenIdx: number) => void
  onRematch: () => void
}) {
  const myTurn = state.winner === null && (me === null || me === state.turn)
  const movable = state.canMove && state.dice ? getMovableTokens(state.players[state.turn], state.dice) : []

  // Map grid cell "r,c" -> tokens present
  const cellTokens = new Map<string, { pi: number; ti: number; color: LudoState['players'][0]['color']; canPick: boolean }[]>()
  state.players.forEach((p, pi) => {
    p.tokens.forEach((pos, ti) => {
      const [r, c] = tokenCoord(pi, ti, pos)
      const key = `${r},${c}`
      const list = cellTokens.get(key) ?? []
      list.push({ pi, ti, color: p.color, canPick: myTurn && state.canMove && pi === state.turn && movable.includes(ti) })
      cellTokens.set(key, list)
    })
  })

  const safeCoords = new Set(Array.from(SAFE_GLOBAL).map((g) => `${OUTER_COORDS[g][0]},${OUTER_COORDS[g][1]}`))

  return (
    <div>
      {/* Player pills */}
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {state.players.map((p, i) => {
          const st = COLOR_STYLES[p.color]
          const finished = p.tokens.filter((t) => t === LUDO_HOME).length
          return (
            <div
              key={i}
              className={cn(
                'rounded-lg border-2 px-2.5 py-1.5 text-left text-[11px]',
                state.turn === i && state.winner === null ? st.light : 'border-[#9BA1A5]/25 bg-white',
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={cn('font-mori-semibold truncate', st.text)}>{p.name}</span>
                <span className="font-mono-code text-[10px] text-[#151515]">{finished}/4</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* 15x15 Classic Ludo Board */}
      <div className="mx-auto grid aspect-square w-full max-w-[390px] grid-cols-15 grid-rows-15 overflow-hidden rounded-xl border-2 border-[#151515] bg-white shadow-md">
        {Array.from({ length: 15 * 15 }).map((_, idx) => {
          const r = Math.floor(idx / 15)
          const c = idx % 15
          const key = `${r},${c}`
          const tokensHere = cellTokens.get(key) ?? []

          let bg = 'bg-white'
          if (r < 6 && c < 6) bg = 'bg-rose-500/20'
          else if (r < 6 && c > 8) bg = 'bg-emerald-500/20'
          else if (r > 8 && c > 8) bg = 'bg-[#FAD13B]/30'
          else if (r > 8 && c < 6) bg = 'bg-[#2D6DC4]/20'
          else if (r >= 6 && r <= 8 && c >= 6 && c <= 8) bg = 'bg-[#151515] text-[#FAD13B]'
          else if (r === 7 && c >= 1 && c <= 5) bg = 'bg-rose-500/35'
          else if (c === 7 && r >= 1 && r <= 5) bg = 'bg-emerald-500/35'
          else if (r === 7 && c >= 9 && c <= 13) bg = 'bg-[#FAD13B]/50'
          else if (c === 7 && r >= 9 && r <= 13) bg = 'bg-[#2D6DC4]/35'

          const isSafe = safeCoords.has(key)

          return (
            <div
              key={key}
              className={cn(
                'relative flex items-center justify-center border border-[#151515]/10 text-[9px]',
                bg,
              )}
            >
              {r === 7 && c === 7 && tokensHere.length === 0 && <span>🏆</span>}
              {isSafe && tokensHere.length === 0 && <span className="text-[#151515]/45">★</span>}
              {tokensHere.map((tk) => (
                <button
                  key={`${tk.pi}-${tk.ti}`}
                  type="button"
                  disabled={!tk.canPick}
                  onClick={() => tk.canPick && onMove(tk.ti)}
                  aria-label={`Move ${tk.color} token ${tk.ti + 1}`}
                  className={cn(
                    'h-4 w-4 rounded-full border border-white shadow-xs transition-transform sm:h-5 sm:w-5',
                    COLOR_STYLES[tk.color].bg,
                    tk.canPick && 'z-10 scale-125 cursor-pointer animate-bounce ring-2 ring-[#151515]',
                  )}
                />
              ))}
            </div>
          )
        })}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-3">
        <p className="font-mono-code text-xs text-[#2D6DC4]">{state.log}</p>
        {state.winner !== null ? (
          <button
            type="button"
            onClick={onRematch}
            className="font-mori-semibold cursor-pointer rounded-lg bg-[#FAD13B] px-4 py-2 text-xs uppercase text-[#151515]"
          >
            Rematch
          </button>
        ) : (
          <button
            type="button"
            disabled={!myTurn || state.canMove}
            onClick={onRoll}
            className="font-mori-semibold cursor-pointer rounded-lg bg-[#FAD13B] px-5 py-2 text-xs uppercase text-[#151515] disabled:cursor-not-allowed disabled:opacity-45"
          >
            🎲 {state.dice ? `Rolled ${state.dice}` : 'Roll Die'}
          </button>
        )}
      </div>
    </div>
  )
}

export function MultiplayerLudo({ soundOn }: { soundOn: boolean; rival: string }) {
  const [mode, setMode] = useState<'online' | 'local'>('online')
  const [name, setName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [room, setRoom] = useState<LudoRoom | null>(null)
  const [me, setMe] = useState<number | null>(null)
  const [err, setErr] = useState('')

  const [localCount, setLocalCount] = useState(2)
  const [local, setLocal] = useState<LudoState | null>(null)

  const roomCode = room?.code
  useEffect(() => {
    if (mode !== 'online' || !roomCode) return
    const timer = window.setInterval(() => {
      fetch(`/api/games/ludo-rooms?code=${roomCode}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { room?: LudoRoom } | null) => {
          if (d?.room) setRoom(d.room)
        })
        .catch(() => {})
    }, 900)
    return () => window.clearInterval(timer)
  }, [mode, roomCode])

  const send = async (payload: Record<string, unknown>) => {
    setErr('')
    const res = await fetch('/api/games/ludo-rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const d = (await res.json()) as { room?: LudoRoom; player?: number; error?: string }
    if (!res.ok) {
      setErr(d.error || 'Error')
      return
    }
    if (d.room) setRoom(d.room)
    if (typeof d.player === 'number') setMe(d.player)
  }

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="mb-4 flex justify-center gap-2">
        {(['online', 'local'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              'font-mono-code cursor-pointer rounded-full border px-4 py-1.5 text-xs uppercase',
              mode === m ? 'border-[#2D6DC4] bg-[#2D6DC4] text-white' : 'border-[#2D6DC4]/30 text-[#2D6DC4]',
            )}
          >
            {m === 'online' ? '🌐 Online Room' : '👥 Pass & Play'}
          </button>
        ))}
      </div>

      {mode === 'online' ? (
        !room ? (
          <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-[#2D6DC4]/20 bg-white p-5">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your nickname (optional)"
              className="font-mori w-full rounded-xl border border-[#9BA1A5]/35 px-3.5 py-2 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
            />
            <button
              type="button"
              onClick={() => {
                sfx.click(soundOn)
                void send({ action: 'create', name: name || 'Player 1' })
              }}
              className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515]"
            >
              Create Ludo Room →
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
                onClick={() => {
                  sfx.click(soundOn)
                  void send({ action: 'join', code: joinCode, name })
                }}
                className="font-mori-semibold cursor-pointer rounded-xl bg-[#2D6DC4] px-5 py-2 text-xs uppercase text-white"
              >
                Join
              </button>
            </div>
            {err && <p className="font-mono-code text-xs text-rose-600">{err}</p>}
            <p className="font-mono-code text-[10px] text-[#9BA1A5]">2–{LUDO_MAX_PLAYERS} players · Roll 6 to bring a token out</p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2">
              <span className="font-mono-code text-xs text-[#2D6DC4]">
                ROOM: <strong className="rounded bg-[#FAD13B] px-1.5 py-0.5 text-[#151515]">{room.code}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setRoom(null)
                  setMe(null)
                }}
                className="font-mono-code cursor-pointer rounded border border-[#2D6DC4]/30 px-2.5 py-1 text-[10px] uppercase text-[#2D6DC4]"
              >
                Leave
              </button>
            </div>

            {!room.started ? (
              <div className="space-y-3 rounded-2xl border border-[#2D6DC4]/20 bg-white p-5">
                <p className="font-mono-code text-[10px] uppercase text-[#9BA1A5]">
                  Lobby · {room.players.length} / {LUDO_MAX_PLAYERS} players
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {room.players.map((p, i) => (
                    <span
                      key={i}
                      className={cn('font-mori-semibold rounded-full border-2 px-3 py-1 text-xs', COLOR_STYLES[p.color].light, COLOR_STYLES[p.color].text)}
                    >
                      {p.name} {i === 0 && '👑'} {me === i && '(you)'}
                    </span>
                  ))}
                </div>
                {me === 0 ? (
                  <button
                    type="button"
                    disabled={room.players.length < 2}
                    onClick={() => {
                      sfx.click(soundOn)
                      void send({ action: 'start', code: room.code, player: me })
                    }}
                    className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase text-[#151515] disabled:opacity-40"
                  >
                    {room.players.length < 2 ? 'Waiting for players…' : 'Start Ludo Game 🎲'}
                  </button>
                ) : (
                  <p className="font-mono-code text-xs text-[#2D6DC4]">Waiting for host to start…</p>
                )}
              </div>
            ) : (
              <LudoBoard
                state={room}
                me={me}
                onRoll={() => {
                  sfx.click(soundOn)
                  void send({ action: 'roll', code: room.code, player: me })
                }}
                onMove={(ti) => {
                  sfx.click(soundOn)
                  void send({ action: 'move', code: room.code, player: me, token: ti })
                }}
                onRematch={() => {
                  sfx.click(soundOn)
                  void send({ action: 'rematch', code: room.code, player: me })
                }}
              />
            )}
          </div>
        )
      ) : !local ? (
        <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-[#2D6DC4]/20 bg-white p-5">
          <p className="font-mono-code text-[10px] uppercase text-[#9BA1A5]">Select players (2–4)</p>
          <div className="flex justify-center gap-2">
            {[2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setLocalCount(n)}
                className={cn(
                  'font-writer h-11 w-11 cursor-pointer rounded-xl border-2 text-lg',
                  localCount === n ? 'border-[#2D6DC4] bg-[#2D6DC4] text-white' : 'border-[#2D6DC4]/25 text-[#2D6DC4]',
                )}
              >
                {n}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.click(soundOn)
              setLocal(startLudoGame(newLudoState(Array.from({ length: localCount }, (_, i) => `Player ${i + 1}`))))
            }}
            className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase text-[#151515]"
          >
            Start {localCount}-Player Ludo 🎲
          </button>
        </div>
      ) : (
        <div>
          <LudoBoard
            state={local}
            me={null}
            onRoll={() => {
              sfx.click(soundOn)
              setLocal((s) => (s ? rollLudoDie(s, s.turn) : s))
            }}
            onMove={(ti) => {
              sfx.click(soundOn)
              setLocal((s) => (s ? moveLudoToken(s, s.turn, ti) : s))
            }}
            onRematch={() => {
              sfx.click(soundOn)
              setLocal((s) => (s ? startLudoGame(s) : s))
            }}
          />
          <button
            type="button"
            onClick={() => setLocal(null)}
            className="font-mono-code mt-3 cursor-pointer text-[11px] text-[#9BA1A5] underline hover:text-[#2D6DC4]"
          >
            Change player count
          </button>
        </div>
      )}
    </div>
  )
}
