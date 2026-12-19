'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { sfx } from '../sound'

type Point = { x: number; y: number }
type Dir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

const GRID = 14

function randomFood(snake: Point[]): Point {
  while (true) {
    const p = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p
  }
}

export function SnakeGame({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [snake, setSnake] = useState<Point[]>([
    { x: 6, y: 7 },
    { x: 5, y: 7 },
    { x: 4, y: 7 },
  ])
  const [food, setFood] = useState<Point>({ x: 10, y: 7 })
  const [running, setRunning] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  const dirRef = useRef<Dir>('RIGHT')
  const foodRef = useRef<Point>(food)
  foodRef.current = food

  const reset = useCallback(() => {
    sfx.click(soundOn)
    const start = [
      { x: 6, y: 7 },
      { x: 5, y: 7 },
      { x: 4, y: 7 },
    ]
    dirRef.current = 'RIGHT'
    setSnake(start)
    setFood(randomFood(start))
    setScore(0)
    setGameOver(false)
    setRunning(true)
  }, [soundOn])

  const changeDir = useCallback((next: Dir) => {
    const cur = dirRef.current
    if ((cur === 'UP' && next === 'DOWN') || (cur === 'DOWN' && next === 'UP')) return
    if ((cur === 'LEFT' && next === 'RIGHT') || (cur === 'RIGHT' && next === 'LEFT')) return
    dirRef.current = next
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') changeDir('UP')
      else if (e.key === 'ArrowDown' || e.key === 's') changeDir('DOWN')
      else if (e.key === 'ArrowLeft' || e.key === 'a') changeDir('LEFT')
      else if (e.key === 'ArrowRight' || e.key === 'd') changeDir('RIGHT')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [changeDir])

  useEffect(() => {
    if (!running || gameOver) return
    const speed = Math.max(85, 165 - score * 4)
    const timer = window.setInterval(() => {
      setSnake((prev) => {
        const head = prev[0]
        const d = dirRef.current
        const next: Point = {
          x: head.x + (d === 'RIGHT' ? 1 : d === 'LEFT' ? -1 : 0),
          y: head.y + (d === 'DOWN' ? 1 : d === 'UP' ? -1 : 0),
        }
        if (next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID || prev.some((p) => p.x === next.x && p.y === next.y)) {
          setGameOver(true)
          setRunning(false)
          return prev
        }
        const ate = next.x === foodRef.current.x && next.y === foodRef.current.y
        const grown = ate ? [next, ...prev] : [next, ...prev.slice(0, -1)]
        if (ate) {
          sfx.click(soundOn)
          setScore((s) => {
            const ns = s + 1
            setBest((b) => Math.max(b, ns))
            return ns
          })
          setFood(randomFood(grown))
        }
        return grown
      })
    }, speed)
    return () => window.clearInterval(timer)
  }, [running, gameOver, score, soundOn])

  return (
    <div className="mx-auto max-w-md text-center">
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          SCORE: <strong>{score}</strong> · BEST: <strong>{best}</strong>
        </span>
        <button
          type="button"
          onClick={reset}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase tracking-[0.06em] text-[#151515]"
        >
          {running ? 'Restart' : 'Start Game'}
        </button>
      </div>

      <div
        className="mx-auto grid aspect-square w-full max-w-[320px] gap-[2px] rounded-xl border-2 border-[#2D6DC4] bg-[#151515] p-2"
        style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: GRID * GRID }).map((_, idx) => {
          const x = idx % GRID
          const y = Math.floor(idx / GRID)
          const isHead = snake[0]?.x === x && snake[0]?.y === y
          const isBody = snake.some((p, i) => i > 0 && p.x === x && p.y === y)
          const isFood = food.x === x && food.y === y
          return (
            <div
              key={idx}
              className={
                isHead
                  ? 'rounded-[3px] bg-[#FAD13B]'
                  : isBody
                    ? 'rounded-[3px] bg-[#2D6DC4]'
                    : isFood
                      ? 'rounded-full bg-emerald-400'
                      : 'rounded-[2px] bg-white/[0.04]'
              }
            />
          )
        })}
      </div>

      {gameOver && (
        <p className="font-mono-code mt-3 text-xs text-[#2D6DC4]">
          Game Over! Score: {score} {score >= 10 ? `— You beat ${rival}!` : `(Reach 10 to beat ${rival})`}
        </p>
      )}

      <div className="mt-4 flex flex-col items-center gap-1.5">
        <button type="button" onClick={() => changeDir('UP')} className="h-9 w-12 cursor-pointer rounded-lg border border-[#2D6DC4]/30 bg-white text-sm text-[#2D6DC4]">
          ▲
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={() => changeDir('LEFT')} className="h-9 w-12 cursor-pointer rounded-lg border border-[#2D6DC4]/30 bg-white text-sm text-[#2D6DC4]">
            ◀
          </button>
          <button type="button" onClick={() => changeDir('DOWN')} className="h-9 w-12 cursor-pointer rounded-lg border border-[#2D6DC4]/30 bg-white text-sm text-[#2D6DC4]">
            ▼
          </button>
          <button type="button" onClick={() => changeDir('RIGHT')} className="h-9 w-12 cursor-pointer rounded-lg border border-[#2D6DC4]/30 bg-white text-sm text-[#2D6DC4]">
            ▶
          </button>
        </div>
        <p className="font-mono-code mt-1 text-[10px] text-[#9BA1A5]">Use Arrow keys, WASD, or buttons</p>
      </div>
    </div>
  )
}
