'use client'

import { useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

const SIZE = 8
const MINES = 10

interface Cell {
  mine: boolean
  open: boolean
  flag: boolean
  adj: number
}

function createBoard(): Cell[][] {
  const b: Cell[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ mine: false, open: false, flag: false, adj: 0 })),
  )
  let placed = 0
  while (placed < MINES) {
    const r = Math.floor(Math.random() * SIZE)
    const c = Math.floor(Math.random() * SIZE)
    if (!b[r][c].mine) {
      b[r][c].mine = true
      placed++
    }
  }
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (b[r][c].mine) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && b[nr][nc].mine) count++
        }
      }
      b[r][c].adj = count
    }
  }
  return b
}

export function Minesweeper({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [board, setBoard] = useState<Cell[][]>(() => createBoard())
  const [flagMode, setFlagMode] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  const reset = () => {
    sfx.click(soundOn)
    setBoard(createBoard())
    setStatus('playing')
  }

  const reveal = (r: number, c: number) => {
    if (status !== 'playing') return
    const next = board.map((row) => row.map((cell) => ({ ...cell })))
    const cell = next[r][c]

    if (flagMode) {
      if (!cell.open) {
        cell.flag = !cell.flag
        sfx.click(soundOn)
        setBoard(next)
      }
      return
    }

    if (cell.open || cell.flag) return
    sfx.click(soundOn)

    if (cell.mine) {
      for (const row of next) for (const item of row) if (item.mine) item.open = true
      setBoard(next)
      setStatus('lost')
      return
    }

    const stack: [number, number][] = [[r, c]]
    while (stack.length > 0) {
      const [cr, cc] = stack.pop()!
      const cur = next[cr][cc]
      if (cur.open || cur.flag) continue
      cur.open = true
      if (cur.adj === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr
            const nc = cc + dc
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && !next[nr][nc].open) stack.push([nr, nc])
          }
        }
      }
    }

    const safeRemaining = next.flat().some((x) => !x.mine && !x.open)
    setBoard(next)
    if (!safeRemaining) setStatus('won')
  }

  const flagsLeft = MINES - board.flat().filter((c) => c.flag).length

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          {status === 'won' ? `You cleared it! Beat ${rival}!` : status === 'lost' ? 'Boom! Hit a mine' : `MINES LEFT: ${flagsLeft}`}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            className={cn(
              'font-mono-code cursor-pointer rounded-md border px-2.5 py-1 text-[10px] uppercase',
              flagMode ? 'border-rose-500 bg-rose-500 text-white' : 'border-[#2D6DC4]/30 text-[#2D6DC4]',
            )}
          >
            {flagMode ? '🚩 Flag ON' : '⛏ Dig'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mx-auto grid aspect-square w-full max-w-[340px] grid-cols-8 gap-1 rounded-xl border-2 border-[#2D6DC4] bg-[#151515] p-2">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => reveal(r, c)}
              className={cn(
                'font-mono-code flex cursor-pointer items-center justify-center rounded text-xs font-bold transition-colors',
                cell.open
                  ? cell.mine
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#FEFCF4] text-[#2D6DC4]'
                  : 'bg-[#2D6DC4] text-[#FAD13B] hover:bg-[#2D6DC4]/80',
              )}
            >
              {cell.open ? (cell.mine ? '💣' : cell.adj > 0 ? cell.adj : '') : cell.flag ? '🚩' : ''}
            </button>
          )),
        )}
      </div>
    </div>
  )
}
