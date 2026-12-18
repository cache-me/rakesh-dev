'use client'

import { usePathname } from 'next/navigation'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type CursorVariant = 'default' | 'small' | 'view' | 'arrow' | 'work'

interface CursorContextValue {
  variant: CursorVariant
  setVariant: (variant: CursorVariant) => void
  hover: (variant: CursorVariant) => { onMouseEnter: () => void; onMouseLeave: () => void }
}

const CursorContext = createContext<CursorContextValue | null>(null)

export function CursorProvider({ children }: { children: React.ReactNode }) {
  const [variant, setVariant] = useState<CursorVariant>('default')
  const pathname = usePathname()

  useEffect(() => {
    setVariant('default')
  }, [pathname])

  const hover = useCallback(
    (next: CursorVariant) => ({
      onMouseEnter: () => setVariant(next),
      onMouseLeave: () => setVariant('default'),
    }),
    [],
  )

  const value = useMemo(() => ({ variant, setVariant, hover }), [variant, hover])

  return <CursorContext.Provider value={value}>{children}</CursorContext.Provider>
}

export function useCursor() {
  const context = useContext(CursorContext)
  if (!context) throw new Error('useCursor must be used inside CursorProvider')
  return context
}
