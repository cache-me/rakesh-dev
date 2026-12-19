'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

interface Card {
  id: number
  symbol: string
  label: string
  flipped: boolean
  matched: boolean
}

const PAIRS = [
  { symbol: '⚡', label: 'Next.js' },
  { symbol: '🚀', label: 'Deploy' },
  { symbol: '🧠', label: 'Claude' },
  { symbol: '🔥', label: 'Postgres' },
  { symbol: '💻', label: 'TypeScript' },
  { symbol: '🎯', label: 'Docker' },
]

function createDeck(): Card[] {
  const deck = [...PAIRS, ...PAIRS].map((p, idx) => ({
    id: idx,
    symbol: p.symbol,
    label: p.label,
    flipped: false,
    matched: false,
  }))
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function MemoryMatch({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [cards, setCards] = useState<Card[]>(() => createDeck())
  const [picked, setPicked] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [locked, setLocked] = useState(false)

  const won = cards.every((c) => c.matched)

  useEffect(() => {
    if (won) return
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(t)
  }, [won])

  const reset = () => {
    sfx.click(soundOn)
    setCards(createDeck())
    setPicked([])
    setMoves(0)
    setSeconds(0)
    setLocked(false)
  }

  const flip = (idx: number) => {
    if (locked || cards[idx].flipped || cards[idx].matched) return
    sfx.click(soundOn)
    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c))
    const nextPicked = [...picked, idx]
    setCards(next)
    setPicked(nextPicked)

    if (nextPicked.length === 2) {
      setMoves((m) => m + 1)
      setLocked(true)
      const [a, b] = nextPicked
      if (next[a].symbol === next[b].symbol) {
        window.setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)))
          setPicked([])
          setLocked(false)
        }, 260)
      } else {
        window.setTimeout(() => {
          setCards((prev) => prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)))
          setPicked([])
          setLocked(false)
        }, 650)
      }
    }
  }

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-3">
        <div className="font-mono-code text-xs text-[#2D6DC4]">
          MOVES: <strong>{moves}</strong> · TIME: <strong>{seconds}s</strong>
        </div>
        <button
          type="button"
          onClick={reset}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase tracking-[0.06em] text-[#151515]"
        >
          Restart
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {cards.map((card, i) => {
          const open = card.flipped || card.matched
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(i)}
              className={cn(
                'flex h-20 cursor-pointer flex-col items-center justify-center rounded-xl border-2 transition-all sm:h-24',
                card.matched
                  ? 'border-emerald-500 bg-emerald-50 text-[#151515]'
                  : open
                    ? 'border-[#2D6DC4] bg-white text-[#151515]'
                    : 'border-[#2D6DC4]/25 bg-[#2D6DC4] text-[#FEFCF4] hover:scale-[1.03]',
              )}
            >
              {open ? (
                <>
                  <span className="text-2xl">{card.symbol}</span>
                  <span className="font-mono-code mt-1 text-[9px] text-[#9BA1A5]">{card.label}</span>
                </>
              ) : (
                <span className="font-writer text-xl text-[#FAD13B]">?</span>
              )}
            </button>
          )
        })}
      </div>

      {won && (
        <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-50 p-4 text-sm text-emerald-900">
          🎉 Cleared in <strong>{moves} moves</strong> ({seconds}s)! {moves <= 10 ? `You beat ${rival}'s record!` : `Try under 10 moves to beat ${rival}.`}
        </div>
      )}
    </div>
  )
}
