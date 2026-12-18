'use client'

import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { Confetti } from '../Confetti'
import { sfx } from '../sound'

const LEVEL_SECONDS = 90
const BEST_KEY = 'dev_arcade_eagle_best'

type Phase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER'

function makeLevel(level: number) {
  const gridSize = level <= 2 ? 2 : level <= 5 ? 3 : level <= 10 ? 4 : level <= 16 ? 5 : 6
  const hue = Math.floor(Math.random() * 360)
  const saturation = 52 + Math.floor(Math.random() * 26)
  const lightness = 42 + Math.floor(Math.random() * 18)
  const shift = Math.max(4.5, 28 - level * 1.45)
  const delta = Math.random() > 0.5 ? shift : -shift
  const hueShift = level > 8 ? (Math.random() > 0.5 ? 4 : -4) : 0
  return {
    gridSize,
    baseColor: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
    oddColor: `hsl(${(hue + hueShift + 360) % 360}, ${saturation}%, ${Math.max(18, Math.min(82, lightness + delta))}%)`,
    oddIndex: Math.floor(Math.random() * gridSize * gridSize),
  }
}

function rankTitle(level: number, rival: string) {
  if (level >= 16) return `${rival}-Grade Pixel Savant`
  if (level >= 10) return 'Principal Frontend Engineer'
  if (level >= 6) return 'Pixel Detective'
  return 'Needs Another Cup of Coffee'
}

export function EagleEye({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU')
  const [level, setLevel] = useState(1)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [hearts, setHearts] = useState(3)
  const [timeLeft, setTimeLeft] = useState(LEVEL_SECONDS)
  const [best, setBest] = useState(1)
  const [grid, setGrid] = useState(() => makeLevel(1))
  const [revealing, setRevealing] = useState(false)
  const [confetti, setConfetti] = useState(0)
  const [misses, setMisses] = useState(0)
  const [message, setMessage] = useState('Spot the rogue tile before the 90s timer hits zero.')
  const timeout = useRef<number | null>(null)

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY) || 1))
    } catch {
      // localStorage can be unavailable in private mode
    }
    return () => {
      if (timeout.current !== null) window.clearTimeout(timeout.current)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'PLAYING' || revealing) return
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [phase, revealing, level])

  useEffect(() => {
    if (phase !== 'PLAYING' || revealing || timeLeft > 0) return
    const remaining = hearts - 1
    setHearts(remaining)
    setStreak(0)
    setRevealing(true)
    setMisses((m) => m + 1)
    sfx.miss(soundOn)
    if (remaining <= 0) {
      setMessage('Time up! Out of hearts.')
      timeout.current = window.setTimeout(() => setPhase('GAME_OVER'), 900)
    } else {
      setMessage(`Time ran out! ${remaining} heart${remaining === 1 ? '' : 's'} left.`)
      timeout.current = window.setTimeout(() => {
        setRevealing(false)
        setTimeLeft(LEVEL_SECONDS)
        setGrid(makeLevel(level))
      }, 850)
    }
  }, [hearts, level, phase, revealing, soundOn, timeLeft])

  const start = () => {
    if (timeout.current !== null) window.clearTimeout(timeout.current)
    setLevel(1)
    setScore(0)
    setStreak(0)
    setHearts(3)
    setTimeLeft(LEVEL_SECONDS)
    setRevealing(false)
    setGrid(makeLevel(1))
    setMessage('Level 1 — 90s on the clock. Find the shifted tile.')
    setPhase('PLAYING')
    sfx.click(soundOn)
  }

  const pick = (index: number) => {
    if (phase !== 'PLAYING' || revealing) return
    if (index === grid.oddIndex) {
      const nextStreak = streak + 1
      const multiplier = Math.min(4, 1 + Math.floor(nextStreak / 3))
      const nextLevel = level + 1
      setScore((s) => s + 10 * multiplier)
      setStreak(nextStreak)
      setLevel(nextLevel)
      setTimeLeft(LEVEL_SECONDS)
      setConfetti((c) => c + 1)
      if (nextLevel > best) {
        setBest(nextLevel)
        try {
          localStorage.setItem(BEST_KEY, String(nextLevel))
        } catch {
          // ignore
        }
      }
      setMessage(nextStreak >= 3 ? `Sharp eye! ${nextStreak}× streak · Level ${nextLevel} (90s)` : `Clean catch! Level ${nextLevel} · Fresh 90s`)
      sfx.success(soundOn, nextStreak)
      setGrid(makeLevel(nextLevel))
      return
    }
    const remaining = hearts - 1
    setHearts(remaining)
    setStreak(0)
    setRevealing(true)
    setMisses((m) => m + 1)
    sfx.miss(soundOn)
    if (remaining <= 0) {
      setMessage('Out of hearts — check the outlined tile.')
      timeout.current = window.setTimeout(() => setPhase('GAME_OVER'), 900)
    } else {
      setMessage(`Missed! ${remaining} heart${remaining === 1 ? '' : 's'} left.`)
      timeout.current = window.setTimeout(() => {
        setRevealing(false)
        setTimeLeft(LEVEL_SECONDS)
        setGrid(makeLevel(level))
      }, 780)
    }
  }

  const primaryButton =
    'font-mori-semibold mt-7 inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#2D6DC4] px-8 py-3.5 text-xs uppercase tracking-[0.1em] text-[#FEFCF4] shadow-md hover:bg-[#151515]'

  if (phase === 'TITLE_MENU') {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-4 text-center">
        <p className="font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#9BA1A5]">[ 90s PER LEVEL · BEST LEVEL: {best} ]</p>
        <h3 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] sm:text-4xl">Eagle Eye — Spot the 1% Shift</h3>
        <p className="font-writer-text mt-2 max-w-md text-base leading-relaxed text-[#151515]/75">
          Every grid hides one subtle rogue color swatch. You have <strong>90 seconds</strong> per level and 3 hearts — spot it fast to build
          streak multipliers.
        </p>
        <div aria-hidden="true" className="mt-6 grid grid-cols-3 gap-2 rounded-xl border border-[#2D6DC4]/20 bg-white p-3 shadow-xs">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <motion.span
              key={i}
              animate={{ scale: i === 4 ? [1, 1.08, 1] : 1 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="h-7 w-7 rounded-md"
              style={{ backgroundColor: i === 4 ? '#4E92EE' : '#2D6DC4' }}
            />
          ))}
        </div>
        <motion.button type="button" whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} onClick={start} className={primaryButton}>
          Start 90s Inspection →
        </motion.button>
      </motion.div>
    )
  }

  if (phase === 'GAME_OVER') {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-6 text-center">
        <p className="font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#9BA1A5]">[ INSPECTION COMPLETE ]</p>
        <h3 className="font-writer mt-2 text-3xl text-[#2D6DC4] sm:text-4xl">{rankTitle(level, rival)}</h3>
        <div className="font-mono-code mt-6 grid grid-cols-3 gap-6 border-y border-[#2D6DC4]/20 px-6 py-4 tabular-nums sm:gap-10">
          <div>
            <p className="text-2xl text-[#2D6DC4]">{level}</p>
            <p className="mt-1 text-[10px] uppercase text-[#9BA1A5]">Level</p>
          </div>
          <div>
            <p className="text-2xl text-[#151515]">{score}</p>
            <p className="mt-1 text-[10px] uppercase text-[#9BA1A5]">Score</p>
          </div>
          <div>
            <p className="text-2xl text-[#2D6DC4]">{best}</p>
            <p className="mt-1 text-[10px] uppercase text-[#9BA1A5]">Best</p>
          </div>
        </div>
        <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={start} className={primaryButton}>
          Beat Level {level} Again
        </motion.button>
      </motion.div>
    )
  }

  return (
    <div className="relative flex flex-col items-center">
      <Confetti triggerKey={confetti} />
      <div className="font-mono-code flex w-full max-w-lg flex-wrap items-center justify-between gap-4 border-b border-[#2D6DC4]/15 pb-3.5 text-xs tabular-nums text-[#151515] sm:text-sm">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="font-bold text-[#2D6DC4]">LVL {level}</span>
          <span aria-hidden="true" className="text-[#9BA1A5]">
            ·
          </span>
          <span className={cn('font-bold', timeLeft <= 15 ? 'text-[#E11D48]' : 'text-[#2D6DC4]')}>{timeLeft}s</span>
          <span aria-hidden="true" className="text-[#9BA1A5]">
            ·
          </span>
          <span>SCORE {score}</span>
          {streak >= 2 && (
            <>
              <span aria-hidden="true" className="text-[#9BA1A5]">
                ·
              </span>
              <span className="rounded bg-[#FAD13B]/65 px-1.5 py-0.5 text-[11px] font-bold text-[#151515]">{streak}×</span>
            </>
          )}
        </div>
        <div aria-label={`${hearts} hearts remaining`} className="flex items-center gap-1.5 text-base">
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < hearts ? 'text-[#E11D48]' : 'text-[#9BA1A5]/35'}>
              ♥
            </span>
          ))}
        </div>
      </div>
      <p className="font-writer mt-4 text-base text-[#2D6DC4]">{message}</p>
      <motion.div
        key={`miss-${misses}`}
        animate={misses > 0 ? { x: [0, -7, 7, -4, 4, 0] } : {}}
        transition={{ duration: 0.32 }}
        className="mt-5 grid aspect-square w-full max-w-[330px] gap-2 rounded-2xl border border-[#2D6DC4]/20 bg-white p-3 shadow-sm sm:max-w-[360px] sm:gap-2.5"
        style={{ gridTemplateColumns: `repeat(${grid.gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: grid.gridSize * grid.gridSize }).map((_, index) => {
          const odd = index === grid.oddIndex
          return (
            <motion.button
              key={`${level}-${index}`}
              type="button"
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.16, delay: Math.min(0.18, index * 0.008) }}
              whileHover={{ scale: 0.96 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => pick(index)}
              aria-label={`Color tile ${index + 1}`}
              style={{ backgroundColor: odd ? grid.oddColor : grid.baseColor }}
              className={cn('cursor-pointer rounded-lg', revealing && odd && 'scale-105 shadow-lg ring-4 ring-[#151515]')}
            />
          )
        })}
      </motion.div>
    </div>
  )
}
