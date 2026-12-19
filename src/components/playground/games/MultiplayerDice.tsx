'use client'

import { motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { DICE_MAX_PLAYERS, DICE_TARGET, holdTurn, newDiceState, rollDie, startDiceGame, type DiceState } from '@/lib/games/dice'
import { cn } from '@/lib/utils'
import { sfx } from '../sound'

interface DiceRoom extends DiceState {
  code: string
}

const PLAYER_COLORS = [
  { dot: 'bg-emerald-500', ring: 'border-emerald-500 bg-emerald-50', text: 'text-emerald-700' },
  { dot: 'bg-[#FAD13B]', ring: 'border-[#FAD13B] bg-amber-50', text: 'text-amber-700' },
  { dot: 'bg-[#2D6DC4]', ring: 'border-[#2D6DC4] bg-blue-50', text: 'text-[#2D6DC4]' },
  { dot: 'bg-rose-500', ring: 'border-rose-500 bg-rose-50', text: 'text-rose-700' },
]

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

function Die({ value, rollId }: { value: number | null; rollId: number }) {
  return (
    <motion.div
      key={rollId}
      initial={{ rotate: -200, scale: 0.55 }}
      animate={{ rotate: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 15 }}
      className="grid h-24 w-24 grid-cols-3 grid-rows-3 gap-1 rounded-2xl border-2 border-[#151515] bg-white p-3 shadow-lg"
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <span
          key={i}
          className={cn(
            'm-auto h-4 w-4 rounded-full',
            value && PIPS[value].includes(i) ? (value === 1 ? 'bg-rose-500' : 'bg-[#151515]') : 'bg-transparent',
          )}
        />
      ))}
    </motion.div>
  )
}

function DiceBoard({
  state,
  me,
  onRoll,
  onHold,
  onRematch,
}: {
  state: DiceState
  me: number | null
  onRoll: () => void
  onHold: () => void
  onRematch: () => void
}) {
  const myTurn = state.winner === null && (me === null || me === state.turn)
  const current = state.players[state.turn]

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {state.players.map((p, i) => {
          const color = PLAYER_COLORS[i]
          const active = state.winner === null && i === state.turn
          return (
            <div
              key={i}
              className={cn(
                'rounded-xl border-2 px-3 py-2 text-left transition-all',
                active || state.winner === i ? color.ring : 'border-[#9BA1A5]/25 bg-white',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={cn('font-mori-semibold flex items-center gap-1.5 truncate text-xs', color.text)}>
                  <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', color.dot)} />
                  {p.name}
                  {me === i && <span className="text-[10px] text-[#9BA1A5]">(you)</span>}
                </span>
                <span className="font-writer text-lg text-[#151515]">{p.score}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F1EFED]">
                <div className={cn('h-full transition-all', color.dot)} style={{ width: `${Math.min(100, (p.score / DICE_TARGET) * 100)}%` }} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex flex-col items-center gap-3">
        <Die value={state.lastRoll} rollId={state.rollId} />
        <p className="font-mono-code text-xs text-[#2D6DC4]">{state.log}</p>
        {state.winner === null ? (
          <>
            <p className="font-mono-code text-[11px] text-[#9BA1A5]">
              {current?.name}&apos;s turn · Turn points: <strong className="text-[#151515]">{state.turnTotal}</strong>
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!myTurn}
                onClick={onRoll}
                className="font-mori-semibold cursor-pointer rounded-xl bg-[#FAD13B] px-6 py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515] transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40"
              >
                🎲 Roll
              </button>
              <button
                type="button"
                disabled={!myTurn || state.turnTotal === 0}
                onClick={onHold}
                className="font-mori-semibold cursor-pointer rounded-xl bg-[#2D6DC4] px-6 py-2.5 text-xs uppercase tracking-[0.06em] text-white transition-transform hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-40"
              >
                ✋ Hold
              </button>
            </div>
            {me !== null && !myTurn && (
              <p className="font-mono-code text-[10px] text-[#9BA1A5]">Waiting for {current?.name}…</p>
            )}
          </>
        ) : (
          <>
            <p className="font-writer text-2xl text-[#2D6DC4]">🏆 {state.players[state.winner].name} wins!</p>
            <button
              type="button"
              onClick={onRematch}
              className="font-mori-semibold cursor-pointer rounded-xl bg-[#FAD13B] px-6 py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515]"
            >
              Rematch
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function MultiplayerDice({ soundOn }: { soundOn: boolean; rival: string }) {
  const [mode, setMode] = useState<'online' | 'local'>('online')
  const [name, setName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [room, setRoom] = useState<DiceRoom | null>(null)
  const [me, setMe] = useState<number | null>(null)
  const [err, setErr] = useState('')

  const [localCount, setLocalCount] = useState(2)
  const [local, setLocal] = useState<DiceState | null>(null)

  const roomCode = room?.code

  useEffect(() => {
    if (mode !== 'online' || !roomCode) return
    const timer = window.setInterval(() => {
      fetch(`/api/games/dice-rooms?code=${roomCode}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { room?: DiceRoom } | null) => {
          if (d?.room) setRoom(d.room)
        })
        .catch(() => {})
    }, 900)
    return () => window.clearInterval(timer)
  }, [mode, roomCode])

  const send = async (payload: Record<string, unknown>) => {
    setErr('')
    const res = await fetch('/api/games/dice-rooms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const d = (await res.json()) as { room?: DiceRoom; player?: number; error?: string }
    if (!res.ok) {
      setErr(d.error || 'Something went wrong')
      return
    }
    if (d.room) setRoom(d.room)
    if (typeof d.player === 'number') setMe(d.player)
  }

  const act = (action: 'start' | 'roll' | 'hold' | 'rematch') => {
    if (!room || me === null) return
    sfx.click(soundOn)
    void send({ action, code: room.code, player: me })
  }

  const leave = () => {
    setRoom(null)
    setMe(null)
  }

  const startLocal = () => {
    sfx.click(soundOn)
    setLocal(startDiceGame(newDiceState(Array.from({ length: localCount }, (_, i) => `Player ${i + 1}`))))
  }

  return (
    <div className="mx-auto max-w-md text-center">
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

      <p className="font-mono-code mb-4 text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">
        First to {DICE_TARGET} wins · Rolling a 1 wipes your turn points
      </p>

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
              onClick={() => {
                sfx.click(soundOn)
                void send({ action: 'create', name: name || 'Player 1' })
              }}
              className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515]"
            >
              Create Dice Room →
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
            <p className="font-mono-code text-[10px] text-[#9BA1A5]">Up to {DICE_MAX_PLAYERS} players per room</p>
          </div>
        ) : (
          <div>
            <div className="mb-3 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
              <span className="font-mono-code text-xs text-[#2D6DC4]">
                ROOM: <strong className="rounded bg-[#FAD13B] px-1.5 py-0.5 text-[#151515]">{room.code}</strong>
              </span>
              <button
                type="button"
                onClick={leave}
                className="font-mono-code cursor-pointer rounded-md border border-[#2D6DC4]/30 px-2.5 py-1 text-[10px] uppercase text-[#2D6DC4]"
              >
                Leave
              </button>
            </div>

            {!room.started ? (
              <div className="space-y-3 rounded-2xl border border-[#2D6DC4]/20 bg-white p-5">
                <p className="font-mono-code text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">
                  Lobby · {room.players.length} / {DICE_MAX_PLAYERS} players
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {room.players.map((p, i) => (
                    <span
                      key={i}
                      className={cn('font-mori-semibold rounded-full border-2 px-3 py-1 text-xs', PLAYER_COLORS[i].ring, PLAYER_COLORS[i].text)}
                    >
                      {p.name}
                      {i === 0 && ' 👑'}
                      {me === i && ' (you)'}
                    </span>
                  ))}
                </div>
                {me === 0 ? (
                  <button
                    type="button"
                    disabled={room.players.length < 2}
                    onClick={() => act('start')}
                    className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {room.players.length < 2 ? 'Waiting for players to join…' : 'Start Game 🎲'}
                  </button>
                ) : (
                  <p className="font-mono-code text-xs text-[#2D6DC4]">Waiting for the host to start…</p>
                )}
              </div>
            ) : (
              <DiceBoard
                state={room}
                me={me}
                onRoll={() => act('roll')}
                onHold={() => act('hold')}
                onRematch={() => act('rematch')}
              />
            )}
            {err && <p className="font-mono-code mt-2 text-xs text-rose-600">{err}</p>}
          </div>
        )
      ) : !local ? (
        <div className="space-y-4 rounded-2xl border border-[#2D6DC4]/20 bg-white p-5">
          <p className="font-mono-code text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">How many players?</p>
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
            onClick={startLocal}
            className="font-mori-semibold w-full cursor-pointer rounded-xl bg-[#FAD13B] py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515]"
          >
            Start {localCount}-Player Game 🎲
          </button>
        </div>
      ) : (
        <div>
          <DiceBoard
            state={local}
            me={null}
            onRoll={() => {
              sfx.click(soundOn)
              setLocal((s) => (s ? rollDie(s, s.turn) : s))
            }}
            onHold={() => {
              sfx.click(soundOn)
              setLocal((s) => (s ? holdTurn(s, s.turn) : s))
            }}
            onRematch={() => {
              sfx.click(soundOn)
              setLocal((s) => (s ? startDiceGame(s) : s))
            }}
          />
          <button
            type="button"
            onClick={() => setLocal(null)}
            className="font-mono-code mt-4 cursor-pointer text-[11px] text-[#9BA1A5] underline hover:text-[#2D6DC4]"
          >
            Change player count
          </button>
        </div>
      )}
    </div>
  )
}
