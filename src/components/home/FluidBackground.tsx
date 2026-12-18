'use client'

import { useEffect, useRef } from 'react'

import { startCanvasFluid, startWebGLFluid, supportsFluid } from './fluid'

export function FluidBackground({ activeIndex }: { activeIndex: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paletteRef = useRef(activeIndex)
  const burstRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const previous = paletteRef.current
    paletteRef.current = activeIndex
    if (previous !== activeIndex) burstRef.current?.()
  }, [activeIndex])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
    })
    return supportsFluid(gl)
      ? startWebGLFluid(canvas, gl, paletteRef, burstRef)
      : startCanvasFluid(canvas, paletteRef, burstRef)
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
}
