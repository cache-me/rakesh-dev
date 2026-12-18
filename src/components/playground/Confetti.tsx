'use client'

import { motion } from 'motion/react'

const PIECES = [
  { angle: -75, dist: 72, color: '#2D6DC4', size: 8 },
  { angle: -45, dist: 94, color: '#FAD13B', size: 10 },
  { angle: -20, dist: 80, color: '#2D6DC4', size: 7 },
  { angle: 15, dist: 86, color: '#FAD13B', size: 9 },
  { angle: 42, dist: 96, color: '#2D6DC4', size: 8 },
  { angle: 70, dist: 74, color: '#FAD13B', size: 7 },
  { angle: -115, dist: 82, color: '#FAD13B', size: 8 },
  { angle: 112, dist: 84, color: '#2D6DC4', size: 9 },
]

export function Confetti({ triggerKey }: { triggerKey: number }) {
  if (triggerKey <= 0) return null
  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
    >
      {PIECES.map((piece, index) => {
        const rad = (piece.angle * Math.PI) / 180
        return (
          <motion.span
            key={index}
            initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
            animate={{
              x: Math.cos(rad) * piece.dist,
              y: Math.sin(rad) * piece.dist - 18,
              scale: [0, 1.2, 0.7],
              opacity: [1, 1, 0],
              rotate: index % 2 === 0 ? 140 : -140,
            }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: piece.size, height: piece.size, backgroundColor: piece.color }}
            className="absolute rounded-[2px]"
          />
        )
      })}
    </div>
  )
}
