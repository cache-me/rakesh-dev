'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { Confetti } from '../Confetti'
import { sfx } from '../sound'

type Mark = 'X' | '0'
type Cell = Mark | null
type Phase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER'
type Winner = 'user' | 'bot' | 'draw' | null

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function findWinner(board: Cell[]) {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { mark: board[a] as Mark, line }
  }
  return null
}

function minimax(board: Cell[], depth: number, maximizing: boolean, bot: Mark, user: Mark): number {
  const result = findWinner(board)
  if (result) return result.mark === bot ? 10 - depth : depth - 10
  if (board.every((cell) => cell !== null)) return 0
  let best = maximizing ? -Infinity : Infinity
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue
    board[i] = maximizing ? bot : user
    const score = minimax(board, depth + 1, !maximizing, bot, user)
    board[i] = null
    best = maximizing ? Math.max(best, score) : Math.min(best, score)
  }
  return best
}

function completingMove(board: Cell[], mark: Mark) {
  for (const [a, b, c] of LINES) {
    const count = [board[a], board[b], board[c]].filter((cell) => cell === mark).length
    const empty = [a, b, c].find((index) => board[index] === null)
    if (count === 2 && empty !== undefined) return empty
  }
  return -1
}

function chooseMove(board: Cell[], bot: Mark, user: Mark) {
  const win = completingMove(board, bot)
  if (win !== -1) return win
  const block = completingMove(board, user)
  if (block !== -1) return block
  const open = board.map((cell, index) => (cell === null ? index : -1)).filter((index) => index !== -1)
  if (!open.length) return -1
  if (open.length >= 7 && Math.random() < 0.35) return open[Math.floor(Math.random() * open.length)]
  let bestScore = -Infinity
  let bestMove = open[0]
  for (const index of open) {
    board[index] = bot
    const score = minimax(board, 0, false, bot, user)
    board[index] = null
    if (score > bestScore) {
      bestScore = score
      bestMove = index
    }
  }
  return bestMove
}

export function MarkIcon({ mark, sizeClass = 'h-10 w-10 sm:h-12 sm:w-12', ghost = false }: { mark: Mark; sizeClass?: string; ghost?: boolean }) {
  if (mark === 'X') {
    return (
      <svg viewBox="0 0 48 48" className={cn(sizeClass, ghost && 'opacity-30')} fill="none">
        <motion.path
          d="M12 12 L36 36"
          stroke="currentColor"
          strokeWidth="5.2"
          strokeLinecap="round"
          initial={ghost ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        />
        <motion.path
          d="M36 12 L12 36"
          stroke="currentColor"
          strokeWidth="5.2"
          strokeLinecap="round"
          initial={ghost ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.18, delay: 0.06, ease: 'easeOut' }}
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 48 48" className={cn(sizeClass, ghost && 'opacity-30')} fill="none">
      <motion.ellipse
        cx="24"
        cy="24"
        rx="11"
        ry="14"
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
        initial={ghost ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      />
    </svg>
  )
}

export function TicTacToe({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU')
  const [userMark, setUserMark] = useState<Mark>('X')
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [winLine, setWinLine] = useState<number[]>([])
  const [winner, setWinner] = useState<Winner>(null)
  const [botThinking, setBotThinking] = useState(false)
  const [confetti, setConfetti] = useState(0)
  const [message, setMessage] = useState('Pick X or 0 for a fair 3×3 match.')
  const [score, setScore] = useState({ user: 0, draws: 0, bot: 0 })
  const timer = useRef<number | null>(null)
  const botMark: Mark = userMark === 'X' ? '0' : 'X'
  const rivalUpper = rival.toUpperCase()

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }, [])

  useEffect(() => () => clearTimer(), [clearTimer])

  const botTurn = useCallback(
    (current: Cell[], bot: Mark, user: Mark) => {
      setBotThinking(true)
      setMessage(`${rival} is planning the next move...`)
      clearTimer()
      timer.current = window.setTimeout(() => {
        const next = [...current]
        const move = chooseMove(next, bot, user)
        if (move !== -1) {
          next[move] = bot
          sfx.placeBot(soundOn)
        }
        const result = findWinner(next)
        setBoard(next)
        setBotThinking(false)
        if (result && result.mark === bot) {
          setWinLine(result.line)
          setWinner('bot')
          setScore((s) => ({ ...s, bot: s.bot + 1 }))
          setMessage(`Good game! ${rival} lined up three cleanly.`)
          setPhase('GAME_OVER')
          sfx.miss(soundOn)
        } else if (next.every((cell) => cell !== null)) {
          setWinLine([])
          setWinner('draw')
          setScore((s) => ({ ...s, draws: s.draws + 1 }))
          setMessage("It's a fair draw! Sharp defense on both sides.")
          setPhase('GAME_OVER')
          sfx.click(soundOn)
        } else {
          setMessage('Your turn. Find an opening.')
        }
      }, 420)
    },
    [clearTimer, rival, soundOn],
  )

  const start = (mark: Mark = userMark) => {
    clearTimer()
    const empty: Cell[] = Array(9).fill(null)
    setBoard(empty)
    setWinLine([])
    setWinner(null)
    setPhase('PLAYING')
    sfx.click(soundOn)
    if (mark === '0') {
      setMessage(`You picked 0 — ${rival} opens fairly as X.`)
      botTurn(empty, 'X', '0')
    } else {
      setBotThinking(false)
      setMessage('You open first as X. Claim any square.')
    }
  }

  const play = (index: number) => {
    if (phase !== 'PLAYING' || botThinking || board[index] !== null) return
    const next = [...board]
    next[index] = userMark
    setBoard(next)
    sfx.placeUser(soundOn)
    const result = findWinner(next)
    if (result && result.mark === userMark) {
      setWinLine(result.line)
      setWinner('user')
      setScore((s) => ({ ...s, user: s.user + 1 }))
      setConfetti((c) => c + 1)
      setMessage(`You beat ${rival} fair and square! Crisp strategy.`)
      setPhase('GAME_OVER')
      sfx.victory(soundOn)
    } else if (next.every((cell) => cell !== null)) {
      setWinLine([])
      setWinner('draw')
      setScore((s) => ({ ...s, draws: s.draws + 1 }))
      setMessage("It's a tie! Ready for a tie-breaker?")
      setPhase('GAME_OVER')
      sfx.click(soundOn)
    } else {
      botTurn(next, botMark, userMark)
    }
  }

  if (phase === 'TITLE_MENU') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="flex flex-col items-center justify-center py-4 text-center"
      >
        <p className="font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#9BA1A5]">[ CHOOSE YOUR MARK · 100% FAIR RULES ]</p>
        <h3 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] sm:text-4xl">Play Tic-Tac-Toe with {rival}</h3>
        <p className="font-writer-text mt-2 max-w-md text-base leading-relaxed text-[#151515]/75">
          Select <strong>X</strong> (first move) or <strong>0</strong> (second move). Classic 3-in-a-row rules — outsmart {rival} cleanly to take
          the W.
        </p>
        <div className="mt-7 grid w-full max-w-sm grid-cols-2 gap-4">
          {(['X', '0'] as Mark[]).map((mark) => {
            const selected = userMark === mark
            return (
              <motion.button
                key={mark}
                type="button"
                whileHover={{ y: -4, rotate: mark === 'X' ? -2 : 2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setUserMark(mark)
                  sfx.click(soundOn)
                }}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 px-4 py-6 transition-colors',
                  selected
                    ? 'border-[#2D6DC4] bg-[#FAD13B]/35 text-[#2D6DC4] shadow-[0_12px_28px_rgba(45,109,196,0.14)]'
                    : 'border-[#2D6DC4]/20 bg-white text-[#2D6DC4]/65 hover:border-[#2D6DC4]/60 hover:text-[#2D6DC4]',
                )}
              >
                <MarkIcon mark={mark} />
                <span className="font-mori-semibold mt-1 text-xs uppercase tracking-[0.08em]">Select {mark}</span>
                <span className="font-handwriting text-lg text-[#151515]/65">{mark === 'X' ? 'You go first' : `${rival} goes first`}</span>
              </motion.button>
            )
          })}
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => start(userMark)}
          className="font-mori-semibold mt-7 inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#2D6DC4] px-8 py-3.5 text-xs uppercase tracking-[0.1em] text-[#FEFCF4] shadow-md hover:bg-[#151515]"
        >
          Begin Match ({userMark} vs {botMark}) →
        </motion.button>
      </motion.div>
    )
  }

  return (
    <div className="relative flex flex-col items-center">
      <div className="flex w-full max-w-lg flex-wrap items-center justify-between gap-4 border-b border-[#2D6DC4]/15 pb-3.5">
        <div className="font-mono-code flex items-center gap-4 text-xs tabular-nums text-[#151515] sm:text-sm">
          <span>
            YOU ({userMark}): <strong className="rounded bg-[#FAD13B]/60 px-1.5 py-0.5 text-[#151515]">{score.user}</strong>
          </span>
          <span aria-hidden="true" className="text-[#9BA1A5]">
            ·
          </span>
          <span className="text-[#9BA1A5]">TIES: {score.draws}</span>
          <span aria-hidden="true" className="text-[#9BA1A5]">
            ·
          </span>
          <span>
            {rivalUpper} ({botMark}): <strong className="text-[#2D6DC4]">{score.bot}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            clearTimer()
            setBotThinking(false)
            setPhase('TITLE_MENU')
            sfx.click(soundOn)
          }}
          className="font-mori cursor-pointer whitespace-nowrap text-[11px] uppercase tracking-[0.08em] text-[#2D6DC4] underline underline-offset-4 hover:text-[#151515]"
        >
          Switch X / 0
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={message}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className={cn(
            'mt-4 flex min-h-[48px] w-full max-w-lg items-center justify-center rounded-xl border px-4 py-2.5 text-center',
            winner === 'user'
              ? 'border-[#2D6DC4] bg-[#FAD13B]/35 text-[#151515]'
              : winner === 'bot'
                ? 'border-[#2D6DC4]/40 bg-[#2D6DC4]/10 text-[#2D6DC4]'
                : 'border-[#2D6DC4]/18 bg-white text-[#2D6DC4]',
          )}
        >
          <p className="font-writer text-base leading-snug sm:text-lg">“{message}”</p>
        </motion.div>
      </AnimatePresence>

      <div className="relative mt-6 flex items-center justify-center">
        <Confetti triggerKey={confetti} />
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {board.map((cell, index) => {
            const inLine = winLine.includes(index)
            const mine = cell === userMark
            const open = phase === 'PLAYING' && !botThinking && cell === null
            return (
              <motion.button
                key={index}
                type="button"
                whileHover={open ? { scale: 1.04, y: -2 } : {}}
                whileTap={open ? { scale: 0.94 } : {}}
                disabled={!open}
                onClick={() => play(index)}
                aria-label={`Square ${index + 1}${cell ? `, ${cell}` : ', empty'}`}
                className={cn(
                  'relative flex h-20 w-20 items-center justify-center rounded-xl border-2 transition-colors duration-150 sm:h-24 sm:w-24',
                  inLine
                    ? winner === 'user'
                      ? 'border-[#2D6DC4] bg-[#FAD13B] text-[#151515] shadow-[0_10px_28px_rgba(250,209,59,0.45)]'
                      : 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4] shadow-[0_10px_28px_rgba(45,109,196,0.3)]'
                    : cell
                      ? mine
                        ? 'border-[#2D6DC4]/45 bg-[#FAD13B]/20 text-[#151515]'
                        : 'border-[#2D6DC4]/40 bg-[#2D6DC4]/10 text-[#2D6DC4]'
                      : open
                        ? 'cursor-pointer border-[#2D6DC4]/20 bg-white text-[#2D6DC4] shadow-xs hover:border-[#2D6DC4]'
                        : 'border-[#2D6DC4]/12 bg-white/60',
                )}
              >
                {cell ? (
                  <MarkIcon mark={cell} />
                ) : (
                  open && (
                    <span className="opacity-0 transition-opacity duration-150 hover:opacity-100">
                      <MarkIcon mark={userMark} ghost />
                    </span>
                  )
                )}
              </motion.button>
            )
          })}
        </div>
        <AnimatePresence>
          {phase === 'GAME_OVER' && (
            <motion.div
              initial={{ scale: 2.1, opacity: 0, rotate: -14 }}
              animate={{ scale: 1, opacity: 1, rotate: -7 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="font-mono-code pointer-events-none absolute -bottom-3 -right-3 z-20 rounded-md border-2 border-[#2D6DC4] bg-[#FEFCF4]/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#2D6DC4] shadow-md sm:-right-7"
            >
              {winner === 'user' ? 'YOU WIN ★' : winner === 'bot' ? `${rivalUpper} WINS` : 'FAIR DRAW'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {phase === 'GAME_OVER' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => start(userMark)}
              className="font-mori-semibold inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#2D6DC4] px-6 py-3 text-xs uppercase tracking-[0.08em] text-[#FEFCF4] shadow-md hover:bg-[#151515]"
            >
              Play Again
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                const swapped: Mark = userMark === 'X' ? '0' : 'X'
                setUserMark(swapped)
                start(swapped)
              }}
              className="font-mori inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-[#2D6DC4]/40 bg-white px-5 py-3 text-xs uppercase tracking-[0.08em] text-[#2D6DC4] hover:border-[#2D6DC4] hover:bg-[#FAD13B]/25"
            >
              Swap to {userMark === 'X' ? '0' : 'X'} & Replay
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
