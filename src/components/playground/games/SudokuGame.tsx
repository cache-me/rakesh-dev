'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

interface Puzzle {
  name: string
  clue: string
  solution: string
}

const PUZZLES: Puzzle[] = [
  {
    name: 'Classic #1',
    clue: '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
    solution: '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
  },
  {
    name: 'Classic #2',
    clue: '009748000700000000020109000007000240064010590098000300000803020000000006000275900',
    solution: '519748632783652419426139875357986241264317598198524367975863124832491756641275983',
  },
]

function parseGrid(str: string): number[] {
  return str.split('').map((c) => Number(c) || 0)
}

export function SudokuGame({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const puzzle = PUZZLES[puzzleIdx]
  const fixed = parseGrid(puzzle.clue)
  const sol = parseGrid(puzzle.solution)

  const [cells, setCells] = useState<number[]>(() => parseGrid(puzzle.clue))
  const [selected, setSelected] = useState<number | null>(null)
  const [mistakes, setMistakes] = useState(0)

  const won = cells.every((v, i) => v === sol[i])

  const loadPuzzle = (idx: number) => {
    sfx.click(soundOn)
    setPuzzleIdx(idx)
    setCells(parseGrid(PUZZLES[idx].clue))
    setSelected(null)
    setMistakes(0)
  }

  const placeNumber = (num: number) => {
    if (selected === null || fixed[selected] !== 0 || won) return
    sfx.click(soundOn)
    setCells((prev) => {
      const next = [...prev]
      next[selected] = num
      return next
    })
    if (num !== 0 && num !== sol[selected]) {
      setMistakes((m) => m + 1)
    }
  }

  const giveHint = () => {
    if (won) return
    const target = selected !== null && cells[selected] !== sol[selected]
      ? selected
      : cells.findIndex((v, i) => v !== sol[i])
    if (target === -1) return
    sfx.click(soundOn)
    setSelected(target)
    setCells((prev) => {
      const next = [...prev]
      next[target] = sol[target]
      return next
    })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected === null) return
      if (e.key >= '1' && e.key <= '9') placeNumber(Number(e.key))
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') placeNumber(0)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          {won ? `Solved! Beat ${rival}! 🎉` : `${puzzle.name} · MISTAKES: ${mistakes}`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={giveHint}
            className="font-mono-code cursor-pointer rounded-md border border-[#2D6DC4]/30 px-2.5 py-1 text-[10px] uppercase text-[#2D6DC4] hover:bg-[#2D6DC4] hover:text-white"
          >
            Hint
          </button>
          <button
            type="button"
            onClick={() => loadPuzzle((puzzleIdx + 1) % PUZZLES.length)}
            className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
          >
            New Puzzle
          </button>
        </div>
      </div>

      <div className="mx-auto grid aspect-square w-full max-w-[360px] grid-cols-9 overflow-hidden rounded-xl border-2 border-[#151515] bg-[#151515]">
        {cells.map((val, idx) => {
          const r = Math.floor(idx / 9)
          const c = idx % 9
          const isFixed = fixed[idx] !== 0
          const isWrong = val !== 0 && val !== sol[idx]
          const isSel = selected === idx
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelected(idx)}
              className={cn(
                'font-mono-code flex cursor-pointer items-center justify-center border border-[#9BA1A5]/30 text-sm font-bold transition-colors sm:text-base',
                c % 3 === 2 && c < 8 && 'border-r-2 border-r-[#151515]',
                r % 3 === 2 && r < 8 && 'border-b-2 border-b-[#151515]',
                isSel
                  ? 'bg-[#FAD13B] text-[#151515]'
                  : isWrong
                    ? 'bg-rose-100 text-rose-600'
                    : isFixed
                      ? 'bg-[#F1EFED] text-[#151515]'
                      : 'bg-white text-[#2D6DC4] hover:bg-[#2D6DC4]/10',
              )}
            >
              {val || ''}
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => placeNumber(n)}
            className="font-mono-code h-9 w-9 cursor-pointer rounded-lg border border-[#2D6DC4]/30 bg-white text-sm font-bold text-[#2D6DC4] hover:bg-[#2D6DC4] hover:text-white"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => placeNumber(0)}
          className="font-mono-code h-9 cursor-pointer rounded-lg border border-[#9BA1A5]/40 bg-white px-2.5 text-xs text-[#151515] hover:border-rose-500 hover:text-rose-600"
        >
          ⌫
        </button>
      </div>
    </div>
  )
}
