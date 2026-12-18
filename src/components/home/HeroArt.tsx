'use client'

import { useEffect, useRef } from 'react'

import type { Img } from '@/lib/content/types'

export function HeroStamp() {
  const points = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2
    const radius = 40 + ((i * 37) % 9) - 4
    return `${(50 + Math.cos(angle) * radius).toFixed(1)},${(50 + Math.sin(angle) * radius).toFixed(1)}`
  })
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="h-12 w-12 object-contain sm:h-16 sm:w-16 md:h-24 md:w-24">
      <path d={`M${points.join(' L')} Z`} fill="#FAD13B" />
      <circle cx="37" cy="41" r="4.5" fill="#2D6DC4" />
      <circle cx="63" cy="41" r="4.5" fill="#2D6DC4" />
      <path d="M31 57 Q50 75 69 57" fill="none" stroke="#2D6DC4" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function Slash() {
  return (
    <svg width="24" height="60" viewBox="-1 -1 31 74" fill="none" aria-hidden="true" className="hidden h-14 w-auto shrink-0 sm:block">
      <path d="M0.633789 71.474L28.7545 0.966797" stroke="#2D6DC4" strokeWidth="0.7" />
    </svg>
  )
}

const BLUE = '#2D6DC4'
const YELLOW = '#FAD13B'
const INK = '#151515'

type TvTheme = 'systems' | 'interfaces' | 'infra'

function themeFromLabel(label: string): TvTheme {
  const l = label.toLowerCase()
  if (l.includes('interface')) return 'interfaces'
  if (l.includes('infra')) return 'infra'
  return 'systems'
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function TvAnimatedScreen({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const theme = themeFromLabel(label)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rand = mulberry32(42)
    const nodes = Array.from({ length: 13 }, () => ({
      x: rand(),
      y: rand() * 0.62 + 0.06,
      vx: (rand() - 0.5) * 0.045,
      vy: (rand() - 0.5) * 0.035,
      r: 1.6 + rand() * 2,
    }))

    let w = 0
    let h = 0
    let raf = 0
    let running = true
    let start = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const sky = (top: string, mid: string, bottom: string) => {
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, top)
      g.addColorStop(0.62, mid)
      g.addColorStop(1, bottom)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }

    const drawSystems = (t: number) => {
      sky('#EAF3FC', '#BAD6EE', '#F7EBD8')

      // Drifting soft light orbs
      for (let i = 0; i < 3; i++) {
        const ox = w * (0.22 + i * 0.28) + Math.sin(t * 0.5 + i * 2.1) * w * 0.045
        const oy = h * (0.2 + i * 0.12) + Math.cos(t * 0.42 + i * 1.7) * h * 0.05
        const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, w * 0.22)
        og.addColorStop(0, 'rgba(255,255,255,0.5)')
        og.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = og
        ctx.fillRect(ox - w * 0.22, oy - w * 0.22, w * 0.44, w * 0.44)
      }

      // Network nodes + links
      for (const n of nodes) {
        n.x += n.vx / 60
        n.y += n.vy / 60
        if (n.x < 0.03 || n.x > 0.97) n.vx *= -1
        if (n.y < 0.05 || n.y > 0.72) n.vy *= -1
      }
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = (a.x - b.x) * w
          const dy = (a.y - b.y) * h
          const dist = Math.hypot(dx, dy)
          if (dist < w * 0.3) {
            ctx.strokeStyle = `rgba(45,109,196,${0.32 * (1 - dist / (w * 0.3))})`
            ctx.beginPath()
            ctx.moveTo(a.x * w, a.y * h)
            ctx.lineTo(b.x * w, b.y * h)
            ctx.stroke()
          }
        }
      }
      ctx.fillStyle = BLUE
      for (const n of nodes) {
        ctx.beginPath()
        ctx.arc(n.x * w, n.y * h, n.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Live chart line
      ctx.strokeStyle = BLUE
      ctx.lineWidth = Math.max(2, w * 0.012)
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      for (let x = 0; x <= w; x += 4) {
        const nx = x / w
        const y = h * 0.52 + Math.sin(nx * 9 - t * 2.4) * h * 0.07 + Math.sin(nx * 23 - t * 4.1) * h * 0.025
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      // Travelling pulse dot on the chart
      const px = ((t * 0.14) % 1) * w
      const pnx = px / w
      const py = h * 0.52 + Math.sin(pnx * 9 - t * 2.4) * h * 0.07 + Math.sin(pnx * 23 - t * 4.1) * h * 0.025
      ctx.fillStyle = YELLOW
      ctx.beginPath()
      ctx.arc(px, py, Math.max(3, w * 0.018), 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4
      ctx.stroke()

      // Bottom equalizer bars
      const bars = 9
      const bw = w * 0.055
      const gap = (w - bars * bw) / (bars + 1)
      for (let i = 0; i < bars; i++) {
        const bh = h * (0.08 + 0.09 * (0.5 + 0.5 * Math.sin(t * 3 + i * 0.9)) * (i % 2 === 0 ? 1 : 0.65))
        ctx.fillStyle = i % 3 === 1 ? YELLOW : i % 3 === 2 ? INK : BLUE
        ctx.globalAlpha = 0.82
        rr(ctx, gap + i * (bw + gap), h - bh - h * 0.04, bw, bh, bw * 0.36)
        ctx.fill()
        ctx.globalAlpha = 1
      }
    }

    const drawInterfaces = (t: number) => {
      sky('#FEF9EC', '#F1E9D2', '#E4EEF8')

      const winW = w * 0.72
      const winH = h * 0.68
      const wx = (w - winW) / 2
      const wy = h * 0.12 + Math.sin(t * 1.3) * h * 0.012

      // Browser window
      ctx.fillStyle = 'rgba(255,255,255,0.94)'
      rr(ctx, wx, wy, winW, winH, 10)
      ctx.fill()
      ctx.strokeStyle = BLUE
      ctx.lineWidth = Math.max(1.6, w * 0.008)
      ctx.stroke()

      // Window chrome
      ctx.fillStyle = '#F1EFED'
      rr(ctx, wx + 2, wy + 2, winW - 4, winH * 0.16, 8)
      ctx.fill()
      ;[INK, YELLOW, BLUE].forEach((c, i) => {
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.arc(wx + winW * 0.07 + i * w * 0.045, wy + winH * 0.08, Math.max(2.2, w * 0.011), 0, Math.PI * 2)
        ctx.fill()
      })

      // Skeleton content lines grow/shrink in a loop
      const phase = (t % 5) / 5
      const rows: Array<[number, number, string]> = [
        [0.18, 0.62, BLUE],
        [0.3, 0.45, '#9BA1A5'],
        [0.42, 0.55, '#9BA1A5'],
        [0.54, 0.34, YELLOW],
      ]
      rows.forEach(([ry, maxW, color], i) => {
        const local = Math.min(1, Math.max(0, phase * 2.2 - i * 0.28))
        const ease = 1 - Math.pow(1 - local, 3)
        ctx.fillStyle = color
        ctx.globalAlpha = 0.85
        rr(ctx, wx + winW * 0.09, wy + winH * ry, winW * maxW * ease, winH * 0.07, winH * 0.035)
        ctx.fill()
        ctx.globalAlpha = 1
      })

      // Avatar circle pop
      const pop = 1 + Math.sin(t * 2.2) * 0.06
      ctx.fillStyle = YELLOW
      ctx.beginPath()
      ctx.arc(wx + winW * 0.82, wy + winH * 0.34, winW * 0.085 * pop, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = INK
      ctx.lineWidth = 1.4
      ctx.stroke()

      // Moving cursor dot along a rounded-rectangle path
      const cx = wx + winW * 0.14
      const cy = wy + winH * 0.22
      const cw = winW * 0.72
      const ch = winH * 0.56
      const p = (t * 0.16) % 1
      const per = 2 * (cw + ch)
      let d = p * per
      let mx = cx
      let my = cy
      if (d < cw) {
        mx = cx + d
        my = cy
      } else if ((d -= cw) < ch) {
        mx = cx + cw
        my = cy + d
      } else if ((d -= ch) < cw) {
        mx = cx + cw - d
        my = cy + ch
      } else {
        d -= cw
        mx = cx
        my = cy + ch - d
      }
      ctx.fillStyle = INK
      ctx.beginPath()
      ctx.arc(mx, my, Math.max(2.6, w * 0.014), 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#FEFCF4'
      ctx.lineWidth = 1.6
      ctx.stroke()

      // Bouncing colour swatches
      const sw = [BLUE, YELLOW, '#151515', '#7FB2E8']
      sw.forEach((c, i) => {
        const bounce = Math.abs(Math.sin(t * 3 + i * 0.8)) * h * 0.045
        ctx.fillStyle = c
        rr(ctx, w * 0.16 + i * w * 0.19, h * 0.9 - bounce - h * 0.055, w * 0.13, h * 0.055, h * 0.028)
        ctx.fill()
      })
    }

    const drawInfra = (t: number) => {
      sky('#DCEBFA', '#A9CCEF', '#F7EBD8')

      // Expanding pulse rings
      for (let i = 0; i < 3; i++) {
        const rp = ((t * 0.22 + i / 3) % 1 + 1) % 1
        ctx.strokeStyle = `rgba(45,109,196,${0.5 * (1 - rp)})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.ellipse(w * 0.5, h * 0.48, w * 0.46 * rp + 4, h * 0.4 * rp + 4, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      // Server stacks
      const stackW = w * 0.2
      const stackH = h * 0.58
      const top = h * 0.19
      for (let s = 0; s < 3; s++) {
        const sx = w * 0.14 + s * w * 0.27 + Math.sin(t * 1.1 + s) * 1.5
        ctx.fillStyle = 'rgba(255,255,255,0.95)'
        rr(ctx, sx, top, stackW, stackH, 7)
        ctx.fill()
        ctx.strokeStyle = BLUE
        ctx.lineWidth = Math.max(1.5, w * 0.007)
        ctx.stroke()
        for (let rI = 0; rI < 3; rI++) {
          const ry = top + stackH * (0.16 + rI * 0.3)
          ctx.fillStyle = '#E8EEF4'
          rr(ctx, sx + stackW * 0.12, ry - stackH * 0.07, stackW * 0.76, stackH * 0.2, 4)
          ctx.fill()
          const on = Math.sin(t * 4 + s * 2 + rI * 1.6) > -0.2
          ctx.fillStyle = on ? (rI === 1 ? YELLOW : BLUE) : '#C8CFE0'
          ctx.beginPath()
          ctx.arc(sx + stackW * 0.24, ry + stackH * 0.03, Math.max(2, w * 0.011), 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#9BA1A5'
          rr(ctx, sx + stackW * 0.38, ry - 1.5, stackW * 0.38, 3, 1.5)
          ctx.fill()
        }
      }

      // Rising data packets
      for (let i = 0; i < 6; i++) {
        const laneX = w * (0.12 + ((i * 0.17) % 0.76))
        const py = h * (1.02 - ((t * 0.22 + i * 0.19) % 1.05))
        ctx.fillStyle = i % 2 === 0 ? YELLOW : BLUE
        ctx.beginPath()
        ctx.arc(laneX, py, Math.max(2.2, w * 0.012), 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(21,21,21,0.65)'
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }

    const draw = (t: number) => {
      if (w === 0 || h === 0) return
      if (theme === 'interfaces') drawInterfaces(t)
      else if (theme === 'infra') drawInfra(t)
      else drawSystems(t)
    }

    const frame = (now: number) => {
      if (!running) return
      draw((now - start) / 1000)
      raf = requestAnimationFrame(frame)
    }

    const ro = new ResizeObserver(() => {
      resize()
      if (reduced) draw(1.4)
    })
    ro.observe(canvas)
    resize()

    if (reduced) {
      draw(1.4)
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true
          if (visible && !running) {
            running = true
            start = performance.now()
            raf = requestAnimationFrame(frame)
          } else if (!visible && running) {
            running = false
            cancelAnimationFrame(raf)
          }
        },
        { threshold: 0.05 },
      )
      io.observe(canvas)
      raf = requestAnimationFrame(frame)
      return () => {
        running = false
        cancelAnimationFrame(raf)
        ro.disconnect()
        io.disconnect()
      }
    }

    return () => {
      ro.disconnect()
    }
  }, [theme])

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
}

export function RetroTv({ video, image, label }: { video: string | null; image: Img | null; label: string }) {
  return (
    <div className="relative h-full w-full" role="img" aria-label="Retro TV">
      <span aria-hidden="true" className="absolute bottom-0 left-[13%] h-[14%] w-[3%] -skew-x-[14deg] rounded-b-sm bg-[#2B2119]" />
      <span aria-hidden="true" className="absolute bottom-0 right-[13%] h-[14%] w-[3%] skew-x-[14deg] rounded-b-sm bg-[#2B2119]" />
      <div className="absolute inset-x-0 top-0 h-[88%] overflow-hidden rounded-[14px] border-[3px] border-[#7C5636] bg-[linear-gradient(160deg,#E9CD96,#C79F5C_60%,#B98B4A)] shadow-[0_14px_30px_rgba(21,21,21,0.18)]">
        <div className="sky-spread absolute left-[5%] top-[7%] h-[86%] w-[62%] overflow-hidden rounded-[8px] border border-black/25">
          {video ? (
            <video src={video} autoPlay loop muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
          ) : image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.url} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <TvAnimatedScreen label={label} />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at center, transparent 58%, rgba(21,21,21,0.16) 100%)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{ backgroundImage: 'repeating-linear-gradient(to bottom, rgba(0,0,0,0.25) 0 1px, transparent 1px 3px)' }}
          />
          <span className="font-mono-code absolute bottom-1.5 right-2 text-[8px] uppercase tracking-[0.14em] text-[#151515]/55">
            {label}
          </span>
        </div>
        <div
          aria-hidden="true"
          className="absolute right-[6%] top-[9%] flex h-[30%] w-[16%] items-center justify-center rounded-full border-[3px] border-[#6D4C2F] bg-[#E4C384]"
        >
          <span className="block h-[22%] w-[22%] rounded-full bg-[#6D4C2F]" />
        </div>
        <div
          aria-hidden="true"
          className="absolute bottom-[8%] right-[5%] h-[42%] w-[18%] rounded-sm opacity-70"
          style={{ backgroundImage: 'repeating-linear-gradient(to bottom, rgba(43,33,25,0.45) 0 2px, transparent 2px 7px)' }}
        />
      </div>
    </div>
  )
}
