'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { useCursor } from '@/components/site/cursor-context'
import { PhotoView } from '@/components/media/SceneArt'
import type { Photo } from '@/lib/content/types'

const POSITIONS = [
  { closed: { x: -70, y: 12, rotate: -10, scale: 0.88, z: 12 }, open: { x: -245, y: -200, rotate: -7, scale: 1.02, z: 16 } },
  { closed: { x: -22, y: 4, rotate: -4, scale: 0.92, z: 14 }, open: { x: -8, y: -182, rotate: -2, scale: 1.06, z: 18 } },
  { closed: { x: 46, y: -18, rotate: 4, scale: 0.97, z: 16 }, open: { x: 235, y: -162, rotate: 7, scale: 1.04, z: 17 } },
  { closed: { x: -42, y: 58, rotate: -3, scale: 0.86, z: 19 }, open: { x: -105, y: -44, rotate: -4, scale: 0.96, z: 22 } },
  { closed: { x: 58, y: 62, rotate: 5, scale: 0.86, z: 20 }, open: { x: 125, y: -32, rotate: 4, scale: 0.96, z: 23 } },
]

export function Envelope({ photos, title }: { photos: Photo[]; title: string }) {
  const { setVariant } = useCursor()
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<number | null>(null)
  const [lightbox, setLightbox] = useState<Photo | null>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const measure = () => {
      const width = window.innerWidth
      setScale(width < 520 ? 0.48 : width < 768 ? 0.68 : 1)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox])

  const items = photos.slice(0, 5)

  return (
    <div className="mt-8 flex flex-col items-center justify-center pb-10 md:mt-12 md:pb-16">
      <div
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => {
          setOpen(false)
          setHovered(null)
        }}
        onClick={() => setOpen((value) => !value)}
        className="relative flex w-full max-w-[780px] select-none items-center justify-center pb-6 pt-36 sm:pt-48 md:pt-60"
      >
        <div className="relative w-[330px] -rotate-[3.5deg] sm:w-[470px] md:w-[560px]">
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center">
            {items.map((photo, index) => {
              const position = POSITIONS[index]
              const state = open ? position.open : position.closed
              const isHovered = hovered === index
              return (
                <motion.button
                  key={index}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    if (open) setLightbox(photo)
                    else setOpen(true)
                  }}
                  onMouseEnter={() => {
                    setHovered(index)
                    setVariant('view')
                  }}
                  onMouseLeave={() => {
                    setHovered(null)
                    setVariant('default')
                  }}
                  animate={{
                    x: state.x * scale,
                    y: (state.y + (isHovered && open ? -10 : 0)) * scale,
                    rotate: state.rotate,
                    scale: state.scale * (isHovered && open ? 1.04 : 1),
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 230,
                    damping: 22,
                    mass: 0.9,
                    delay: open ? index * 0.025 : (4 - index) * 0.015,
                  }}
                  style={{ zIndex: isHovered ? 29 : state.z }}
                  aria-label={`Inspect ${photo.caption}`}
                  className="pointer-events-auto absolute top-3 aspect-[1.48/1] w-[162px] cursor-pointer overflow-hidden rounded-lg border border-[#E6E0D3] bg-white p-1.5 shadow-[0_12px_30px_rgba(21,21,21,0.14)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6DC4] sm:w-[214px] md:w-[244px]"
                >
                  <PhotoView photo={photo} className="h-full w-full rounded-[4px]" />
                </motion.button>
              )
            })}
          </div>

          <div className="relative mt-16 aspect-[560/300] w-full sm:mt-20 md:mt-24">
            <svg
              aria-hidden="true"
              viewBox="0 0 560 142"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-[99%] left-0 right-0 z-10 h-[47%] w-full overflow-visible drop-shadow-[0_-8px_20px_rgba(21,21,21,0.05)]"
            >
              <path d="M 4 142 L 260 12 Q 280 2 300 12 L 556 142 Z" fill="#F5F0E4" stroke="#E2DBCC" strokeWidth="1.25" />
              <path d="M 24 142 L 265 24 Q 280 17 295 24 L 536 142 Z" fill="#FBF8F0" />
            </svg>
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10 rounded-b-xl border border-[#DFD8C8] bg-gradient-to-b from-[#DFD8C8] via-[#EBE5D8] to-[#F7F3EA]"
            />
            <div className="relative z-30 h-full w-full cursor-pointer overflow-hidden rounded-b-xl border border-[#E2DBCC] bg-[#FAF7EF] shadow-[0_24px_60px_rgba(21,21,21,0.11)]">
              <svg aria-hidden="true" viewBox="0 0 560 300" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
                <defs>
                  <filter id="envFlapShadow" x="-10%" y="-15%" width="120%" height="130%">
                    <feDropShadow dx="0" dy="-3" stdDeviation="4" floodColor="#151515" floodOpacity="0.06" />
                  </filter>
                </defs>
                <path d="M 0 0 L 238 0 Q 280 18 322 0 L 560 0" fill="none" stroke="#E4DEC9" strokeWidth="1.2" />
                <path d="M 0 0 L 264 156 L 0 300 Z" fill="#FBF9F2" stroke="#E7E1D3" strokeWidth="1" />
                <path d="M 560 0 L 296 156 L 560 300 Z" fill="#F9F6EE" stroke="#E7E1D3" strokeWidth="1" />
                <path
                  d="M 0 300 L 262 140 Q 280 129 298 140 L 560 300 Z"
                  fill="#FFFFFF"
                  stroke="#E5DFD0"
                  strokeWidth="1.2"
                  filter="url(#envFlapShadow)"
                />
              </svg>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-5 flex items-center gap-2 opacity-35 sm:right-7 sm:top-6"
              >
                <svg viewBox="0 0 64 24" className="h-5 w-12 text-[#2D6DC4]" fill="none">
                  <path d="M2 6 Q 10 2, 18 6 T 34 6 T 50 6 T 62 6" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M2 12 Q 10 8, 18 12 T 34 12 T 50 12 T 62 12" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M2 18 Q 10 14, 18 18 T 34 18 T 50 18 T 62 18" stroke="currentColor" strokeWidth="1.2" />
                </svg>
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-[#2D6DC4] text-center sm:h-12 sm:w-12">
                  <span className="font-mono-code text-[7px] uppercase leading-[1.15] tracking-[0.06em] text-[#2D6DC4]">
                    git
                    <br />
                    push
                  </span>
                </div>
              </div>
              <div className="relative z-10 flex h-full w-full items-end justify-between gap-4 p-6 sm:p-8 md:p-10">
                <div>
                  <span className="font-mono-code mb-1 block text-[9px] uppercase tracking-[0.12em] text-[#9BA1A5] sm:text-[10px]">
                    [ FIELD NOTES & COMMITS ]
                  </span>
                  <h3 className="font-writer text-2xl leading-none tracking-[-0.04em] text-[#2D6DC4] sm:text-4xl md:text-[42px]">
                    {title}
                  </h3>
                </div>
                <span aria-hidden="true" className="font-mono-code shrink-0 text-3xl text-[#2D6DC4] sm:text-4xl">
                  {'</>'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="font-mori mt-6 text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">Hover or tap the envelope to open memories</p>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.caption}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#151515]/88 p-6 backdrop-blur-xs"
          >
            <div onClick={(event) => event.stopPropagation()} className="relative flex w-full max-w-3xl flex-col items-center">
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close memory photo"
                className="mb-3 flex h-10 w-10 cursor-pointer items-center justify-center self-end rounded-full border border-[#FEFCF4]/30 text-[#FEFCF4] hover:bg-[#FEFCF4] hover:text-[#151515]"
              >
                ✕
              </button>
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                className="w-full max-w-2xl rounded-xl bg-white p-2 shadow-2xl"
              >
                <PhotoView photo={lightbox} className="aspect-[1.48/1] max-h-[76vh] w-full rounded-lg" imgClassName="object-contain" />
              </motion.div>
              <p className="font-handwriting mt-3 text-2xl text-[#FEFCF4]">{lightbox.caption}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
