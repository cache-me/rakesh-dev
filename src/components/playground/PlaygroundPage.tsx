'use client'

import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { HeroStamp } from '@/components/home/HeroArt'
import { PhotoView } from '@/components/media/SceneArt'
import { useCursor } from '@/components/site/cursor-context'
import type { Frame, Playground } from '@/lib/content/types'
import { cn } from '@/lib/utils'
import { ArcadeModal } from './ArcadeModal'

const SHAPE: Record<Frame['shape'], string> = {
  portrait: 'aspect-[4/5]',
  square: 'aspect-square',
  landscape: 'aspect-[4/3]',
}

export function PlaygroundPage({ content, rival }: { content: Playground; rival: string }) {
  const { setVariant, hover } = useCursor()
  const gridRef = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [arcadeOpen, setArcadeOpen] = useState(false)
  const frames = content.frames
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ['start end', 'end start'] })
  const outerY = useTransform(scrollYProgress, [0, 1], [24, -48])
  const middleY = useTransform(scrollYProgress, [0, 1], [-16, 36])
  const closeArcade = useCallback(() => setArcadeOpen(false), [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (selected === null) return
      if (event.key === 'Escape') setSelected(null)
      else if (event.key === 'ArrowRight') setSelected((i) => (i === null ? null : (i + 1) % frames.length))
      else if (event.key === 'ArrowLeft') setSelected((i) => (i === null ? null : (i - 1 + frames.length) % frames.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [frames.length, selected])

  useEffect(() => {
    document.body.style.overflow = selected === null ? '' : 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [selected])

  const columns = [0, 1, 2].map((column) => frames.map((frame, index) => ({ frame, index })).filter(({ index }) => index % 3 === column))
  const current = selected === null ? null : frames[selected]

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] pb-24 pt-28 text-[#2D6DC4] md:pt-36">
      <div className="mx-auto max-w-[1280px] px-6 md:px-12">
        <div className="mb-14 flex flex-col items-center text-center md:mb-20">
          <span aria-hidden="true" className="font-mono-code mb-5 text-3xl text-[#2D6DC4]">
            {'{ ▶ }'}
          </span>
          <h1 className="font-writer text-balance text-4xl tracking-[-0.04em] text-[#2D6DC4] sm:text-6xl md:text-7xl">
            {content.titleLead} <span className="font-script text-[1.15em] font-normal">{content.titleScript}</span>
          </h1>
          <p className="font-mori mt-4 max-w-md text-xs uppercase tracking-[0.08em] text-[#9BA1A5]">{content.intro}</p>
          <div className="mt-8 flex flex-col items-center gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05, rotate: -1.5, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              onClick={() => setArcadeOpen(true)}
              {...hover('small')}
              className="font-mori-semibold group relative inline-flex cursor-pointer items-center justify-center gap-3.5 whitespace-nowrap rounded-xl border-2 border-[#2D6DC4] bg-[#FAD13B] px-7 py-3.5 text-xs uppercase tracking-[0.08em] text-[#151515] shadow-[6px_6px_0px_#2D6DC4] transition-shadow duration-150 hover:shadow-[2px_2px_0px_#2D6DC4] sm:text-sm"
            >
              <motion.span
                aria-hidden="true"
                animate={{ rotate: [0, 8, -8, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                className="inline-flex h-6 w-6 [&>svg]:h-6 [&>svg]:w-6"
              >
                <HeroStamp />
              </motion.span>
              <span>Challenge {rival} — Play a Game</span>
              <span aria-hidden="true" className="inline-block transition-transform duration-150 group-hover:translate-x-1">
                →
              </span>
            </motion.button>
            <p className="font-handwriting text-lg text-[#2D6DC4]/80">Tic-Tac-Toe, Eagle Eye (90s) & 3-Lap Bike Race vs {rival}</p>
          </div>
        </div>

        <div ref={gridRef} className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-5">
          {columns.map((column, columnIndex) => (
            <motion.div key={columnIndex} style={{ y: columnIndex === 1 ? middleY : outerY }} className="flex flex-col gap-4 md:gap-5">
              {column.map(({ frame, index }) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(index)}
                  onMouseEnter={() => setVariant('view')}
                  onMouseLeave={() => setVariant('default')}
                  aria-label={`Open ${frame.title}`}
                  className="group relative cursor-pointer overflow-hidden rounded-lg bg-[#F1EFED] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6DC4]"
                >
                  <PhotoView
                    photo={frame.photo}
                    className={cn('w-full transition-transform duration-300 group-hover:scale-[1.03]', SHAPE[frame.shape])}
                  />
                  <span className="font-mono-code pointer-events-none absolute bottom-2 left-2 rounded bg-[#FEFCF4]/90 px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] text-[#2D6DC4] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    {frame.title}
                  </span>
                </button>
              ))}
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {current && selected !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#151515]/92 p-4 backdrop-blur-sm md:p-10"
          >
            <div onClick={(event) => event.stopPropagation()} className="mb-4 flex w-full max-w-5xl items-center justify-between text-[#FEFCF4]">
              <div className="font-mori flex items-center gap-3 text-xs">
                <span className="tabular-nums text-[#FAD13B]">
                  {String(selected + 1).padStart(2, '0')} / {frames.length}
                </span>
                <span aria-hidden="true" className="text-[#9BA1A5]">
                  ·
                </span>
                <span>{current.title}</span>
                {current.caption && <span className="font-handwriting text-base text-[#FEFCF4]/70">— {current.caption}</span>}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#FEFCF4]/25 text-lg text-[#FEFCF4] transition-colors hover:bg-[#FEFCF4] hover:text-[#151515]"
              >
                ✕
              </button>
            </div>
            <div onClick={(event) => event.stopPropagation()} className="relative flex max-h-[78vh] w-full max-w-5xl items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSelected((selected - 1 + frames.length) % frames.length)}
                aria-label="Previous frame"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FEFCF4]/25 text-lg text-[#FEFCF4] transition-colors hover:bg-[#FEFCF4] hover:text-[#151515]"
              >
                ←
              </button>
              <motion.div
                key={selected}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className={cn('max-h-[75vh] w-[min(78vw,900px)] overflow-hidden rounded-lg shadow-2xl', SHAPE[current.shape])}
                style={{ maxWidth: current.shape === 'portrait' ? '60vh' : current.shape === 'square' ? '75vh' : undefined }}
              >
                <PhotoView photo={current.photo} className="h-full w-full" imgClassName="object-contain bg-[#151515]" />
              </motion.div>
              <button
                type="button"
                onClick={() => setSelected((selected + 1) % frames.length)}
                aria-label="Next frame"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#FEFCF4]/25 text-lg text-[#FEFCF4] transition-colors hover:bg-[#FEFCF4] hover:text-[#151515]"
              >
                →
              </button>
            </div>
            <div onClick={(event) => event.stopPropagation()} className="mt-6 flex items-center gap-2">
              {frames.map((frame, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(index)}
                  aria-label={`View frame ${index + 1}`}
                  className={cn(
                    'h-2.5 w-2.5 cursor-pointer rounded-full transition-all',
                    index === selected ? 'scale-110 bg-[#FAD13B]' : 'bg-[#FEFCF4]/35 hover:bg-[#FEFCF4]/70',
                  )}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ArcadeModal isOpen={arcadeOpen} onClose={closeArcade} rival={rival} />
    </main>
  )
}
