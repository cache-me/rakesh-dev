'use client'

import { useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

const ROWS = 6
const COLS = 7
type Cell = 0 | 1 | 2 // 1 = Player (Yellow), 2 = AI (Blue)

function emptyBoard(): Cell[][] {
  return Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(0))
}

function checkWin(b: Cell[][], p: Cell): boolean {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (b[r][c] !== p) continue
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]
      for (const [dr, dc] of dirs) {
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

function dropRow(b: Cell[][], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) if (b[r][col] === 0) return r
  return -1
}

export function ConnectFour({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [board, setBoard] = useState<Cell[][]>(() => emptyBoard())
  const [winner, setWinner] = useState<string | null>(null)

  const reset = () => {
    sfx.click(soundOn)
    setBoard(emptyBoard())
    setWinner(null)
  }

  const playCol = (col: number) => {
    if (winner) return
    const r = dropRow(board, col)
    if (r === -1) return

    sfx.click(soundOn)
    const next = board.map((row) => [...row])
    next[r][col] = 1
    if (checkWin(next, 1)) {
      setBoard(next)
      setWinner('You win! 🎉')
      return
    }

    // Smart AI: win if possible, else block player, else center-biased random
    const validCols = Array.from({ length: COLS }, (_, i) => i).filter((c) => dropRow(next, c) !== -1)
    if (validCols.length === 0) {
      setBoard(next)
      setWinner('Draw!')
      return
    }

    let aiCol = validCols.includes(3) ? 3 : validCols[Math.floor(Math.random() * validCols.length)]
    for (const c of validCols) {
      const tr = dropRow(next, c)
      next[tr][c] = 2
      if (checkWin(next, 2)) {
        aiCol = c
        next[tr][c] = 0
        break
      }
      next[tr][c] = 0
    }
    for (const c of validCols) {
      const tr = dropRow(next, c)
      next[tr][c] = 1
      if (checkWin(next, 1)) {
        aiCol = c
        next[tr][c] = 0
        break
      }
      next[tr][c] = 0
    }

    const ar = dropRow(next, aiCol)
    next[ar][aiCol] = 2
    setBoard(next)
    if (checkWin(next, 2)) setWinner(`${rival} AI wins!`)
  }

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          {winner ?? `You (Yellow) vs ${rival} AI (Blue)`}
        </span>
        <button
          type="button"
          onClick={reset}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2 rounded-2xl border-2 border-[#2D6DC4] bg-[#151515] p-3">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => playCol(c)}
              aria-label={`Drop in column ${c + 1}`}
              className={cn(
                'aspect-square cursor-pointer rounded-full border-2 transition-transform hover:scale-105',
                cell === 1
                  ? 'border-[#FAD13B] bg-[#FAD13B]'
                  : cell === 2
                    ? 'border-[#2D6DC4] bg-[#2D6DC4]'
                    : 'border-white/10 bg-[#FEFCF4]/10 hover:bg-[#FEFCF4]/25',
              )}
            />
          )),
        )}
      </div>
    </div>
  )
}
