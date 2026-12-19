'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { ChessGame } from './games/ChessGame'
import { CodeTyper } from './games/CodeTyper'
import { ConnectFour } from './games/ConnectFour'
import { EagleEye } from './games/EagleEye'
import { Game2048 } from './games/Game2048'
import { MemoryMatch } from './games/MemoryMatch'
import { Minesweeper } from './games/Minesweeper'
import { BikeIcon, MotoRace } from './games/MotoRace'
import { MultiplayerArena } from './games/MultiplayerArena'
import { MultiplayerConnectFour } from './games/MultiplayerConnectFour'
import { MultiplayerDice } from './games/MultiplayerDice'
import { MultiplayerLudo } from './games/MultiplayerLudo'
import { SimonSays } from './games/SimonSays'
import { SnakeGame } from './games/SnakeGame'
import { SudokuGame } from './games/SudokuGame'
import { TicTacToe } from './games/TicTacToe'
import { WhackABug } from './games/WhackABug'
import { sfx } from './sound'

type GameId =
  | 'tic-tac-toe'
  | 'eagle-eye'
  | 'moto-sprint'
  | 'memory-match'
  | 'snake-sprint'
  | 'code-typer'
  | 'chess-ai'
  | 'game-2048'
  | 'connect-four'
  | 'minesweeper'
  | 'whack-a-bug'
  | 'simon-says'
  | 'sudoku'
  | 'multiplayer'
  | 'multiplayer-c4'
  | 'dice-duel'
  | 'ludo'

const games = (rival: string) =>
  [
    {
      id: 'tic-tac-toe',
      index: '01',
      title: 'Tic-Tac-Toe',
      subtitle: 'Fair 3×3 Duel',
      pitch: `Pick X or 0 against ${rival}. Clean rules — no hacks, best mind wins.`,
      tilt: -1.5,
    },
    {
      id: 'eagle-eye',
      index: '02',
      title: 'Eagle Eye',
      subtitle: '90s Per Level',
      pitch: 'Spot the 1% shifted tile within 90 seconds per level across growing grids.',
      tilt: 0,
    },
    {
      id: 'moto-sprint',
      index: '03',
      title: 'Mountain Moto GP',
      subtitle: '3 Laps · 30s Each',
      pitch: `Enter your name and race ${rival}'s chosen bike across 3 thrilling 30-second laps.`,
      tilt: 1.5,
    },
    {
      id: 'memory-match',
      index: '04',
      title: 'Memory Flip',
      subtitle: '12 Cards · Tech Pairs',
      pitch: `Match all 6 tech-stack pairs in under 10 moves to beat ${rival}'s best record.`,
      tilt: -1,
    },
    {
      id: 'snake-sprint',
      index: '05',
      title: 'Snake Sprint',
      subtitle: 'Retro Grid · Speed Ramp',
      pitch: 'Classic arcade snake with Arrow/WASD or tap controls. Score 10+ to win.',
      tilt: 0.5,
    },
    {
      id: 'code-typer',
      index: '06',
      title: 'Code Typer',
      subtitle: 'Live WPM · Dev Snippets',
      pitch: `Type real TypeScript & SQL snippets at 55+ WPM to out-type ${rival}.`,
      tilt: 1,
    },
    {
      id: 'chess-ai',
      index: '07',
      title: 'Chess vs AI',
      subtitle: '8×8 · Claude or Fast AI',
      pitch: `Play White against Claude AI or ${rival}'s fast chess engine. Toggle AI mode anytime.`,
      tilt: -1,
    },
    {
      id: 'game-2048',
      index: '08',
      title: '2048 Sprint',
      subtitle: '4×4 · Number Merge',
      pitch: 'Slide and merge matching tiles with Arrow/WASD keys to chase the 2048 tile.',
      tilt: 0.5,
    },
    {
      id: 'connect-four',
      index: '09',
      title: 'Connect Four',
      subtitle: '7×6 · Smart AI Rival',
      pitch: `Drop discs to connect 4 in a row before ${rival}'s AI blocks and outplays you.`,
      tilt: 1,
    },
    {
      id: 'minesweeper',
      index: '10',
      title: 'Minesweeper',
      subtitle: '8×8 · 10 Hidden Mines',
      pitch: 'Classic logic sweep with Dig & Flag modes. Clear every safe tile without hitting a mine.',
      tilt: -1,
    },
    {
      id: 'whack-a-bug',
      index: '11',
      title: 'Whack-a-Bug',
      subtitle: '30s · Dev Reflex',
      pitch: `Squash production 🐛 bugs fast without breaking 🚀 deploys. Beat ${rival}'s 18 pts!`,
      tilt: 0.5,
    },
    {
      id: 'simon-says',
      index: '12',
      title: 'Simon Says',
      subtitle: '4-Color Memory',
      pitch: 'Watch the glowing color pattern and repeat it round by round as it grows longer.',
      tilt: 1,
    },
    {
      id: 'sudoku',
      index: '13',
      title: 'Sudoku 9×9',
      subtitle: 'Logic · Hints Included',
      pitch: 'Classic 9×9 Sudoku with instant mistake highlighting, hints, and multiple puzzles.',
      tilt: -0.5,
    },
    {
      id: 'multiplayer',
      index: '14',
      title: 'Multiplayer Arena',
      subtitle: '2P · Online Room + Local',
      pitch: 'Create a 4-letter live room code to battle a friend online, or play 2P Pass & Play.',
      tilt: 0.5,
    },
    {
      id: 'multiplayer-c4',
      index: '15',
      title: 'Connect Four 2P',
      subtitle: '2P · Online Room + Local',
      pitch: 'Live 2-player Connect Four (Green vs Yellow) with 4-letter room codes or Pass & Play.',
      tilt: -0.5,
    },
    {
      id: 'dice-duel',
      index: '16',
      title: 'Dice Duel',
      subtitle: '2–4P · Online Room + Local',
      pitch: 'Push your luck to 50 first — bank points with Hold, but a rolled 1 wipes your turn.',
      tilt: 0.5,
    },
    {
      id: 'ludo',
      index: '17',
      title: 'Ludo King 2–4P',
      subtitle: '2–4P · Online Room + Local',
      pitch: 'Classic 4-color Ludo! Roll 6 to launch tokens, cut opponents, and race all 4 home.',
      tilt: -0.5,
    },
  ] as { id: GameId; index: string; title: string; subtitle: string; pitch: string; tilt: number }[]

export function ArcadeModal({ isOpen, onClose, rival }: { isOpen: boolean; onClose: () => void; rival: string }) {
  const [screen, setScreen] = useState<'SELECT_GAME' | GameId>('SELECT_GAME')
  const [soundOn, setSoundOn] = useState(true)
  const [page, setPage] = useState(0)
  const list = games(rival)
  const perPage = 3
  const totalPages = Math.ceil(list.length / perPage)
  const visibleGames = list.slice(page * perPage, page * perPage + perPage)

  const prevPage = () => {
    sfx.click(soundOn)
    setPage((p) => (p - 1 + totalPages) % totalPages)
  }

  const nextPage = () => {
    sfx.click(soundOn)
    setPage((p) => (p + 1) % totalPages)
  }

  useEffect(() => {
    if (!isOpen) {
      setScreen('SELECT_GAME')
      setPage(0)
      return
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      else if (screen === 'SELECT_GAME' && event.key === 'ArrowLeft') setPage((p) => (p - 1 + totalPages) % totalPages)
      else if (screen === 'SELECT_GAME' && event.key === 'ArrowRight') setPage((p) => (p + 1) % totalPages)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose, screen, totalPages])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const active = screen === 'SELECT_GAME' ? null : (list.find((game) => game.id === screen) ?? null)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${rival}'s Play Studio`}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#151515]/55 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 28, rotate: -1 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ type: 'spring', stiffness: 280, damping: 23 }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-2xl border-2 border-[#2D6DC4] bg-[#FEFCF4] text-[#2D6DC4] shadow-[0_32px_90px_rgba(21,21,21,0.28)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2D6DC4]/15 bg-white/80 px-5 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                {screen === 'SELECT_GAME' ? (
                  <span className="font-mono-code text-xs uppercase tracking-[0.1em] text-[#2D6DC4]">{rival}&apos;s Play Studio</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setScreen('SELECT_GAME')
                      sfx.click(soundOn)
                    }}
                    className="font-mori inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#2D6DC4]/30 px-3 py-1.5 text-xs uppercase tracking-[0.06em] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                  >
                    ← All Games
                  </button>
                )}
                {active && (
                  <>
                    <span aria-hidden="true" className="text-[#9BA1A5]">
                      ·
                    </span>
                    <span className="font-writer text-lg text-[#2D6DC4]">{active.title}</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSoundOn((value) => !value)}
                  className="font-mono-code cursor-pointer whitespace-nowrap rounded-md border border-[#2D6DC4]/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.06em] text-[#2D6DC4] hover:border-[#2D6DC4]"
                >
                  {soundOn ? 'Sound On' : 'Sound Off'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close game popup"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#2D6DC4]/30 text-sm text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-7 sm:px-10 sm:py-9">
              <AnimatePresence mode="wait">
                {screen === 'SELECT_GAME' ? (
                  <motion.div key="picker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
                    <div className="text-center">
                      <p className="font-handwriting text-2xl text-[#2D6DC4]/80">Pick a quick round between scrolling frames</p>
                      <h2 className="font-writer mt-1 text-3xl tracking-[-0.04em] text-[#2D6DC4] sm:text-5xl">Choose your game</h2>
                      <div className="mt-4 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={prevPage}
                          aria-label="Previous games"
                          className="font-mono-code flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#2D6DC4]/30 bg-white text-sm text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                        >
                          ←
                        </button>
                        <div className="flex items-center gap-2">
                          {Array.from({ length: totalPages }).map((_, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                sfx.click(soundOn)
                                setPage(i)
                              }}
                              aria-label={`Game page ${i + 1}`}
                              className={cn(
                                'h-2.5 cursor-pointer rounded-full transition-all',
                                page === i ? 'w-7 bg-[#2D6DC4]' : 'w-2.5 bg-[#2D6DC4]/25 hover:bg-[#2D6DC4]/50',
                              )}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={nextPage}
                          aria-label="Next games"
                          className="font-mono-code flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#2D6DC4]/30 bg-white text-sm text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                        >
                          →
                        </button>
                      </div>
                      <p className="font-mono-code mt-2 text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">
                        Slide {page + 1} / {totalPages} · {list.length} playable games
                      </p>
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={page}
                        initial={{ opacity: 0, x: 28 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -28 }}
                        transition={{ duration: 0.22 }}
                        className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3"
                      >
                      {visibleGames.map((game, index) => (
                        <motion.button
                          key={game.id}
                          type="button"
                          initial={{ opacity: 0, y: 24, rotate: game.tilt }}
                          animate={{ opacity: 1, y: 0, rotate: game.tilt }}
                          transition={{ type: 'spring', stiffness: 260, damping: 20, delay: index * 0.07 }}
                          whileHover={{ y: -8, rotate: 0, scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            setScreen(game.id)
                            sfx.click(soundOn)
                          }}
                          className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border-2 border-[#2D6DC4]/25 bg-white p-6 text-left shadow-[0_14px_34px_rgba(45,109,196,0.09)] hover:border-[#2D6DC4] hover:shadow-[0_20px_44px_rgba(45,109,196,0.18)]"
                        >
                          <div>
                            <div className="font-mono-code flex items-center justify-between text-xs text-[#9BA1A5]">
                              <span>
                                {game.index} · {game.subtitle}
                              </span>
                            </div>
                            <div aria-hidden="true" className="my-5 flex h-24 w-full items-center justify-center rounded-xl border border-[#2D6DC4]/12 bg-[#FEFCF4]">
                              {game.id === 'tic-tac-toe' && (
                                <div className="font-writer grid grid-cols-3 gap-1.5 text-lg text-[#2D6DC4]">
                                  {['X', '0', 'X', '', 'X', '0', '0', '', 'X'].map((cell, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'flex h-6 w-6 items-center justify-center rounded border border-[#2D6DC4]/20',
                                        i === 0 || i === 4 || i === 8 ? 'bg-[#FAD13B]/65 font-bold' : 'bg-white',
                                      )}
                                    >
                                      {cell}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'eagle-eye' && (
                                <div className="grid grid-cols-3 gap-1.5">
                                  {[0, 1, 2, 3, 4, 5].map((i) => (
                                    <span key={i} className="h-6 w-6 rounded" style={{ backgroundColor: i === 2 ? '#70A8F5' : '#2D6DC4' }} />
                                  ))}
                                </div>
                              )}
                              {game.id === 'moto-sprint' && (
                                <motion.div animate={{ x: [-6, 8, -6] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}>
                                  <BikeIcon primary="#2D6DC4" accent="#FAD13B" numberTag="06" />
                                </motion.div>
                              )}
                              {game.id === 'memory-match' && (
                                <div className="grid grid-cols-3 gap-1.5 text-base">
                                  {['⚡', '?', '🚀', '?', '⚡', '🧠'].map((sym, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'flex h-7 w-7 items-center justify-center rounded border text-xs',
                                        sym === '?' ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FAD13B]' : 'border-[#2D6DC4]/25 bg-white',
                                      )}
                                    >
                                      {sym}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'snake-sprint' && (
                                <div className="flex items-center gap-1 rounded-lg bg-[#151515] px-4 py-3">
                                  <span className="h-3.5 w-3.5 rounded-[2px] bg-[#2D6DC4]" />
                                  <span className="h-3.5 w-3.5 rounded-[2px] bg-[#2D6DC4]" />
                                  <span className="h-3.5 w-3.5 rounded-[2px] bg-[#2D6DC4]" />
                                  <span className="h-3.5 w-3.5 rounded-[2px] bg-[#FAD13B]" />
                                  <span className="ml-3 h-3 w-3 rounded-full bg-emerald-400" />
                                </div>
                              )}
                              {game.id === 'code-typer' && (
                                <div className="font-mono-code rounded-lg bg-[#151515] px-3 py-2 text-[11px] text-emerald-400">
                                  const ship = <span className="text-[#FAD13B]">true</span>;
                                </div>
                              )}
                              {game.id === 'chess-ai' && (
                                <div className="grid grid-cols-4 gap-0.5 overflow-hidden rounded border border-[#2D6DC4]/30 text-base">
                                  {['♜', '♞', '♝', '♛', '', '♙', '', '♔'].map((ch, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'flex h-7 w-7 items-center justify-center',
                                        (Math.floor(i / 4) + (i % 4)) % 2 === 1 ? 'bg-[#2D6DC4]/25' : 'bg-white',
                                      )}
                                    >
                                      {ch}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'game-2048' && (
                                <div className="font-writer grid grid-cols-2 gap-1.5 text-sm font-bold">
                                  <span className="flex h-8 w-8 items-center justify-center rounded bg-[#FEF3C7] text-[#151515]">4</span>
                                  <span className="flex h-8 w-8 items-center justify-center rounded bg-[#FAD13B] text-[#151515]">8</span>
                                  <span className="flex h-8 w-8 items-center justify-center rounded bg-[#2D6DC4] text-white">64</span>
                                  <span className="flex h-8 w-8 items-center justify-center rounded bg-[#151515] text-[#FAD13B]">2K</span>
                                </div>
                              )}
                              {game.id === 'connect-four' && (
                                <div className="grid grid-cols-4 gap-1.5 rounded-lg bg-[#151515] p-2.5">
                                  {[0, 1, 2, 0, 1, 2, 1, 2].map((c, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'h-4 w-4 rounded-full',
                                        c === 1 ? 'bg-[#FAD13B]' : c === 2 ? 'bg-[#2D6DC4]' : 'bg-white/15',
                                      )}
                                    />
                                  ))}
                                </div>
                              )}
                              {game.id === 'minesweeper' && (
                                <div className="font-mono-code grid grid-cols-3 gap-1 text-xs font-bold">
                                  {['1', '🚩', '2', '', '💣', '1'].map((t, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'flex h-7 w-7 items-center justify-center rounded',
                                        t === '💣' ? 'bg-rose-500 text-white' : t === '🚩' ? 'bg-[#2D6DC4] text-[#FAD13B]' : 'bg-white text-[#2D6DC4] border border-[#2D6DC4]/20',
                                      )}
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'whack-a-bug' && (
                                <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#151515] p-2 text-base">
                                  {['', '🐛', '', '🚀', '', '🐛'].map((em, i) => (
                                    <span key={i} className="flex h-7 w-7 items-center justify-center rounded bg-white/10">
                                      {em}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'simon-says' && (
                                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#151515] p-2">
                                  <span className="h-7 w-7 rounded bg-[#2D6DC4]" />
                                  <span className="h-7 w-7 rounded bg-[#FAD13B]" />
                                  <span className="h-7 w-7 rounded bg-emerald-500" />
                                  <span className="h-7 w-7 rounded bg-rose-500" />
                                </div>
                              )}
                              {game.id === 'sudoku' && (
                                <div className="font-mono-code grid grid-cols-3 gap-0.5 rounded border-2 border-[#151515] bg-[#151515] text-xs font-bold">
                                  {['5', '3', '', '6', '', '9', '', '8', '4'].map((n, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'flex h-6 w-6 items-center justify-center',
                                        n ? 'bg-[#F1EFED] text-[#151515]' : 'bg-[#FAD13B]/40 text-[#2D6DC4]',
                                      )}
                                    >
                                      {n}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'multiplayer' && (
                                <div className="flex items-center gap-3">
                                  <span className="font-writer flex h-10 w-10 items-center justify-center rounded-xl border-2 border-emerald-500 bg-emerald-50 text-xl font-bold text-emerald-600">
                                    X
                                  </span>
                                  <span className="font-mono-code text-xs text-[#9BA1A5]">VS</span>
                                  <span className="font-writer flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#FAD13B] bg-amber-50 text-xl font-bold text-amber-500">
                                    O
                                  </span>
                                </div>
                              )}
                              {game.id === 'multiplayer-c4' && (
                                <div className="grid grid-cols-4 gap-1.5 rounded-lg bg-[#151515] p-2.5">
                                  {[1, 2, 0, 1, 2, 1, 2, 1].map((c, i) => (
                                    <span
                                      key={i}
                                      className={cn(
                                        'h-4 w-4 rounded-full',
                                        c === 1 ? 'bg-emerald-500' : c === 2 ? 'bg-[#FAD13B]' : 'bg-white/15',
                                      )}
                                    />
                                  ))}
                                </div>
                              )}
                              {game.id === 'dice-duel' && (
                                <div className="flex items-center gap-3">
                                  {[
                                    { pips: [0, 4, 8], tilt: '-rotate-12' },
                                    { pips: [0, 2, 3, 5, 6, 8], tilt: 'rotate-6' },
                                  ].map((die, d) => (
                                    <span
                                      key={d}
                                      className={cn(
                                        'grid h-11 w-11 grid-cols-3 grid-rows-3 gap-0.5 rounded-lg border-2 border-[#151515] bg-white p-1.5',
                                        die.tilt,
                                      )}
                                    >
                                      {Array.from({ length: 9 }).map((_, i) => (
                                        <span
                                          key={i}
                                          className={cn('m-auto h-1.5 w-1.5 rounded-full', die.pips.includes(i) ? 'bg-[#151515]' : 'bg-transparent')}
                                        />
                                      ))}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {game.id === 'ludo' && (
                                <div className="grid grid-cols-2 gap-1 rounded-lg border-2 border-[#151515] bg-white p-1.5">
                                  <span className="flex h-7 w-7 items-center justify-center rounded bg-rose-500/25">
                                    <span className="h-3.5 w-3.5 rounded-full bg-rose-500" />
                                  </span>
                                  <span className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/25">
                                    <span className="h-3.5 w-3.5 rounded-full bg-emerald-500" />
                                  </span>
                                  <span className="flex h-7 w-7 items-center justify-center rounded bg-[#2D6DC4]/25">
                                    <span className="h-3.5 w-3.5 rounded-full bg-[#2D6DC4]" />
                                  </span>
                                  <span className="flex h-7 w-7 items-center justify-center rounded bg-[#FAD13B]/40">
                                    <span className="h-3.5 w-3.5 rounded-full bg-[#FAD13B]" />
                                  </span>
                                </div>
                              )}
                            </div>
                            <h3 className="font-writer text-2xl tracking-[-0.03em] text-[#2D6DC4]">{game.title}</h3>
                            <p className="font-writer-text mt-2 text-sm leading-relaxed text-[#151515]/70">{game.pitch}</p>
                          </div>
                          <div className="font-mori-semibold mt-6 flex items-center justify-between border-t border-[#2D6DC4]/12 pt-4 text-xs uppercase tracking-[0.08em] text-[#2D6DC4] group-hover:text-[#151515]">
                            <span>Launch Game</span>
                            <span className="transition-transform duration-150 group-hover:translate-x-1">→</span>
                          </div>
                        </motion.button>
                      ))}
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  <motion.div
                    key={screen}
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -12 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  >
                    {screen === 'tic-tac-toe' && <TicTacToe soundOn={soundOn} rival={rival} />}
                    {screen === 'eagle-eye' && <EagleEye soundOn={soundOn} rival={rival} />}
                    {screen === 'moto-sprint' && <MotoRace soundOn={soundOn} rival={rival} />}
                    {screen === 'memory-match' && <MemoryMatch soundOn={soundOn} rival={rival} />}
                    {screen === 'snake-sprint' && <SnakeGame soundOn={soundOn} rival={rival} />}
                    {screen === 'code-typer' && <CodeTyper soundOn={soundOn} rival={rival} />}
                    {screen === 'chess-ai' && <ChessGame soundOn={soundOn} rival={rival} />}
                    {screen === 'game-2048' && <Game2048 soundOn={soundOn} rival={rival} />}
                    {screen === 'connect-four' && <ConnectFour soundOn={soundOn} rival={rival} />}
                    {screen === 'minesweeper' && <Minesweeper soundOn={soundOn} rival={rival} />}
                    {screen === 'whack-a-bug' && <WhackABug soundOn={soundOn} rival={rival} />}
                    {screen === 'simon-says' && <SimonSays soundOn={soundOn} rival={rival} />}
                    {screen === 'sudoku' && <SudokuGame soundOn={soundOn} rival={rival} />}
                    {screen === 'multiplayer' && <MultiplayerArena soundOn={soundOn} rival={rival} />}
                    {screen === 'multiplayer-c4' && <MultiplayerConnectFour soundOn={soundOn} rival={rival} />}
                    {screen === 'dice-duel' && <MultiplayerDice soundOn={soundOn} rival={rival} />}
                    {screen === 'ludo' && <MultiplayerLudo soundOn={soundOn} rival={rival} />}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
