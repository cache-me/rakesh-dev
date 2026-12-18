'use client'

import { motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'

import { useCursor } from './cursor-context'

const spring = { stiffness: 450, damping: 35, mass: 0.4 }

export function CustomCursor() {
  const { variant } = useCursor()
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const springX = useSpring(x, spring)
  const springY = useSpring(y, spring)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || reduced.matches) {
      setEnabled(false)
      return
    }
    setEnabled(true)
    const move = (event: MouseEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      setVisible(true)
    }
    const leave = () => setVisible(false)
    const enter = () => setVisible(true)
    window.addEventListener('mousemove', move, { passive: true })
    document.addEventListener('mouseleave', leave)
    document.addEventListener('mouseenter', enter)
    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', leave)
      document.removeEventListener('mouseenter', enter)
    }
  }, [x, y])

  if (!enabled || !visible) return null

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden items-center justify-center md:flex"
      style={{ x: springX, y: springY, translateX: '-50%', translateY: '-50%' }}
    >
      {variant === 'view' ? (
        <motion.div
          key="view"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.16 }}
          className="font-mori-semibold flex items-center justify-center rounded-full bg-[#FAD13B] px-4 py-2 text-[11px] tracking-[0.08em] text-[#151515] shadow-md"
        >
          VIEW
        </motion.div>
      ) : variant === 'work' ? (
        <motion.div
          key="work"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.16 }}
          className="font-mori-semibold flex items-center justify-center whitespace-nowrap rounded-full bg-[#2D6DC4] px-4 py-2 text-[11px] uppercase tracking-[0.08em] text-[#FEFCF4] shadow-md"
        >
          WORK WITH ME
        </motion.div>
      ) : variant === 'arrow' ? (
        <motion.div
          key="arrow"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.16 }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FAD13B] text-[#151515] shadow-md"
        >
          <span className="text-sm leading-none">↗</span>
        </motion.div>
      ) : (
        <motion.div
          key="dot"
          animate={{ width: variant === 'small' ? 10 : 14, height: variant === 'small' ? 10 : 14 }}
          transition={{ duration: 0.15 }}
          className="rounded-full bg-[#2D6DC4]/85 ring-2 ring-[#FEFCF4]/70"
        />
      )}
    </motion.div>
  )
}
