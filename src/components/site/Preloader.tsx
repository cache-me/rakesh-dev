'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

export function Preloader({ words, onComplete }: { words: string[]; onComplete: () => void }) {
  const [index, setIndex] = useState(0)
  const [show, setShow] = useState(true)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShow(false)
      onComplete()
      return
    }
    let done: ReturnType<typeof setTimeout> | undefined
    const timer = setInterval(() => {
      setIndex((current) => {
        if (current >= words.length - 1) {
          clearInterval(timer)
          done = setTimeout(() => {
            setShow(false)
            onComplete()
          }, 260)
          return current
        }
        return current + 1
      })
    }, 240)
    return () => {
      clearInterval(timer)
      if (done) clearTimeout(done)
    }
  }, [onComplete, words.length])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FEFCF4]"
          aria-live="polite"
        >
          <motion.p
            key={words[index]}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="font-mori select-none text-2xl tracking-[0.06em] text-[#2D6DC4]"
          >
            {words[index]}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
