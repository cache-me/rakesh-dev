'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'
import { EagleEye } from './games/EagleEye'
import { BikeIcon, MotoRace } from './games/MotoRace'
import { TicTacToe } from './games/TicTacToe'
import { sfx } from './sound'

type GameId = 'tic-tac-toe' | 'eagle-eye' | 'moto-sprint'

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
  ] as { id: GameId; index: string; title: string; subtitle: string; pitch: string; tilt: number }[]

export function ArcadeModal({ isOpen, onClose, rival }: { isOpen: boolean; onClose: () => void; rival: string }) {
  const [screen, setScreen] = useState<'SELECT_GAME' | GameId>('SELECT_GAME')
  const [soundOn, setSoundOn] = useState(true)
  const list = games(rival)

  useEffect(() => {
    if (!isOpen) {
      setScreen('SELECT_GAME')
      return
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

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
                    </div>
                    <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                      {list.map((game, index) => (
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
                    </div>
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
