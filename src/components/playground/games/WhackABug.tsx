'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

export function WhackABug({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [running, setRunning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(30)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)
  const [isDeploy, setIsDeploy] = useState(false)

  const start = () => {
    sfx.click(soundOn)
    setScore(0)
    setTimeLeft(30)
    setRunning(true)
  }

  useEffect(() => {
    if (!running) return
    const tick = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setRunning(false)
          setActiveIdx(null)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => window.clearInterval(tick)
  }, [running])

  useEffect(() => {
    if (!running) return
    const pop = window.setInterval(() => {
      setActiveIdx(Math.floor(Math.random() * 9))
      setIsDeploy(Math.random() < 0.22)
    }, 680)
    return () => window.clearInterval(pop)
  }, [running])

  const hit = (idx: number) => {
    if (!running || idx !== activeIdx) return
    sfx.click(soundOn)
    setActiveIdx(null)
    setScore((s) => {
      const next = isDeploy ? Math.max(0, s - 2) : s + 1
      setBest((b) => Math.max(b, next))
      return next
    })
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          SCORE: <strong>{score}</strong> · TIME: <strong>{timeLeft}s</strong> · BEST: <strong>{best}</strong>
        </span>
        <button
          type="button"
          onClick={start}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
        >
          {running ? 'Restart' : 'Start'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 rounded-2xl border-2 border-[#2D6DC4] bg-[#151515] p-4">
        {Array.from({ length: 9 }).map((_, idx) => {
          const popped = running && idx === activeIdx
          return (
            <button
              key={idx}
              type="button"
              onClick={() => hit(idx)}
              className={cn(
                'flex h-20 cursor-pointer items-center justify-center rounded-xl border-2 text-3xl transition-all',
                popped
                  ? isDeploy
                    ? 'scale-105 border-emerald-400 bg-emerald-500/20'
                    : 'scale-105 border-[#FAD13B] bg-[#FAD13B]/20'
                  : 'border-white/10 bg-white/5',
              )}
            >
              {popped ? (isDeploy ? '🚀' : '🐛') : ''}
            </button>
          )
        })}
      </div>

      <p className="font-mono-code mt-3 text-[11px] text-[#9BA1A5]">
        Squash 🐛 bugs (+1) · Don’t break 🚀 deploys (-2) · Beat {rival}’s 18 pts!
      </p>
    </div>
  )
}
