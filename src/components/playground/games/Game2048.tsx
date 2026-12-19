'use client'

import { useCallback, useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

type Grid = number[][]

function emptyGrid(): Grid {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0])
}

function addTile(g: Grid): Grid {
  const next = g.map((r) => [...r])
  const empty: [number, number][] = []
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (next[r][c] === 0) empty.push([r, c])
  if (empty.length === 0) return next
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  next[r][c] = Math.random() < 0.9 ? 2 : 4
  return next
}

function slideRow(row: number[]): { row: number[]; gained: number } {
  const nums = row.filter((n) => n !== 0)
  let gained = 0
  for (let i = 0; i < nums.length - 1; i++) {
    if (nums[i] === nums[i + 1]) {
      nums[i] *= 2
      gained += nums[i]
      nums.splice(i + 1, 1)
    }
  }
  while (nums.length < 4) nums.push(0)
  return { row: nums, gained }
}

const TILE_STYLE: Record<number, string> = {
  0: 'bg-[#F1EFED] text-transparent',
  2: 'bg-white text-[#151515]',
  4: 'bg-[#FEF3C7] text-[#151515]',
  8: 'bg-[#FAD13B] text-[#151515]',
  16: 'bg-[#2D6DC4]/30 text-[#151515]',
  32: 'bg-[#2D6DC4]/60 text-white',
  64: 'bg-[#2D6DC4] text-white',
  128: 'bg-[#151515] text-[#FAD13B]',
}

export function Game2048({ soundOn }: { soundOn: boolean; rival: string }) {
  const [grid, setGrid] = useState<Grid>(() => addTile(addTile(emptyGrid())))
  const [score, setScore] = useState(0)

  const move = useCallback(
    (dir: 'LEFT' | 'RIGHT' | 'UP' | 'DOWN') => {
      setGrid((prev) => {
        let gained = 0
        let changed = false
        const next = prev.map((r) => [...r])

        const applyLine = (line: number[]) => {
          const { row, gained: g } = slideRow(line)
          gained += g
          return row
        }

        if (dir === 'LEFT' || dir === 'RIGHT') {
          for (let r = 0; r < 4; r++) {
            const orig = dir === 'LEFT' ? next[r] : [...next[r]].reverse()
            const res = applyLine(orig)
            const finalRow = dir === 'LEFT' ? res : res.reverse()
            if (finalRow.some((v, i) => v !== next[r][i])) changed = true
            next[r] = finalRow
          }
        } else {
          for (let c = 0; c < 4; c++) {
            const col = [next[0][c], next[1][c], next[2][c], next[3][c]]
            const orig = dir === 'UP' ? col : [...col].reverse()
            const res = applyLine(orig)
            const finalCol = dir === 'UP' ? res : res.reverse()
            for (let r = 0; r < 4; r++) {
              if (finalCol[r] !== next[r][c]) changed = true
              next[r][c] = finalCol[r]
            }
          }
        }

        if (!changed) return prev
        sfx.click(soundOn)
        if (gained > 0) setScore((s) => s + gained)
        return addTile(next)
      })
    },
    [soundOn],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') move('LEFT')
      else if (e.key === 'ArrowRight' || e.key === 'd') move('RIGHT')
      else if (e.key === 'ArrowUp' || e.key === 'w') move('UP')
      else if (e.key === 'ArrowDown' || e.key === 's') move('DOWN')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [move])

  const reset = () => {
    sfx.click(soundOn)
    setGrid(addTile(addTile(emptyGrid())))
    setScore(0)
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          SCORE: <strong>{score}</strong>
        </span>
        <button
          type="button"
          onClick={reset}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
        >
          New Game
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2.5 rounded-2xl border-2 border-[#2D6DC4]/25 bg-[#2D6DC4]/10 p-3">
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={cn(
              'font-writer flex aspect-square items-center justify-center rounded-xl text-2xl font-bold shadow-xs transition-all',
              TILE_STYLE[val] ?? 'bg-[#151515] text-[#FAD13B]',
            )}
          >
            {val || ''}
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center gap-2">
        {(['LEFT', 'UP', 'DOWN', 'RIGHT'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => move(d)}
            className="font-mono-code cursor-pointer rounded-lg border border-[#2D6DC4]/30 bg-white px-3 py-1.5 text-xs text-[#2D6DC4] hover:bg-[#2D6DC4] hover:text-white"
          >
            {d === 'LEFT' ? '◀' : d === 'RIGHT' ? '▶' : d === 'UP' ? '▲' : '▼'}
          </button>
        ))}
      </div>
    </div>
  )
}
