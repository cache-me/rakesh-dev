'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { Confetti } from '../Confetti'
import { sfx } from '../sound'

const LAPS = 3
const LAP_SECONDS = 30
const W = 820
const H = 430
const HORIZON = 166

type Phase = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER'
type LapWinner = 'user' | 'bot'
interface Obstacle {
  id: number
  laneX: number
  z: number
  kind: 'boost' | 'barrier'
  consumed?: boolean
}
interface Tree {
  side: number
  offsetX: number
  z: number
  heightScale: number
}

const TAUNTS = [
  (name: string, rival: string) =>
    `Hey ${name}, did it hurt when ${rival} #06 leaned past you on that hairpin? Even slow riders get the best mountain views 😉`,
  (name: string, rival: string) =>
    `Are you a Docker build on hotel Wi-Fi, ${name}? Because ${rival} crossed the checkered gantry while your bike was still pulling layers!`,
  (name: string, rival: string) =>
    `Don't feel bad, ${name} — in ${rival}'s mirrors you looked super aerodynamic back there in 2nd place 😉 Want a rematch?`,
  (name: string, rival: string) =>
    `${name}, ${rival}'s Superbike #06 runs on cold brew and zero-latency edge functions. Ready to take another shot?`,
]

export function BikeIcon({ primary, accent, numberTag }: { primary: string; accent: string; numberTag: string }) {
  return (
    <svg viewBox="0 0 112 58" className="h-12 w-24 sm:h-14 sm:w-28" fill="none">
      <ellipse cx="56" cy="53" rx="44" ry="4" fill="#151515" fillOpacity="0.16" />
      <circle cx="24" cy="39" r="12" fill="#151515" />
      <circle cx="24" cy="39" r="6.5" fill="#FEFCF4" stroke={primary} strokeWidth="2" />
      <circle cx="88" cy="39" r="12" fill="#151515" />
      <circle cx="88" cy="39" r="6.5" fill="#FEFCF4" stroke={primary} strokeWidth="2" />
      <path d="M24 39 L48 34 L66 20 L82 28 L88 39" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="42" y="27" width="18" height="12" rx="3" fill="#2B323A" />
      <path d="M12 37 L44 35 L49 30" stroke="#9BA1A5" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M23 24 L46 16 L71 13 L89 23 L74 30 L32 30 Z" fill={primary} stroke="#151515" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M68 13 L80 6 L88 18 Z" fill={accent} stroke="#151515" strokeWidth="1.4" />
      <path d="M88 21 L94 23 L88 26 Z" fill="#FAD13B" />
      <circle cx="40" cy="23" r="7" fill="#FEFCF4" stroke="#151515" strokeWidth="1.4" />
      <text x="40" y="26" textAnchor="middle" fontSize="8" fontWeight="800" fill="#151515">
        {numberTag}
      </text>
    </svg>
  )
}

function drawRider(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  lean: number,
  isPlayer: boolean,
  boosting: boolean,
  crashing: boolean,
  time: number,
  label?: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = 'rgba(10, 14, 24, 0.42)'
  ctx.beginPath()
  ctx.ellipse(lean * 16, 2, 34, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.rotate(lean)
  if (crashing) ctx.globalAlpha = Math.sin(time * 22) > 0 ? 0.55 : 0.95

  const body = isPlayer ? '#FAD13B' : '#2D6DC4'
  const dark = isPlayer ? '#D97706' : '#1D4E96'
  const suit = isPlayer ? '#161B26' : '#F8FAFC'
  const stripe = isPlayer ? '#FAD13B' : '#2D6DC4'
  const helmet = isPlayer ? '#E11D48' : '#2D6DC4'

  if (boosting) {
    const flame = 22 + Math.sin(time * 45) * 8
    ;[-13, 13].forEach((fx) => {
      const gradient = ctx.createLinearGradient(fx, -16, fx, -16 + flame)
      gradient.addColorStop(0, '#FFFFFF')
      gradient.addColorStop(0.35, '#38BDF8')
      gradient.addColorStop(0.75, '#FACC15')
      gradient.addColorStop(1, 'rgba(239, 68, 68, 0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.moveTo(fx - 4.5, -18)
      ctx.lineTo(fx, -18 + flame)
      ctx.lineTo(fx + 4.5, -18)
      ctx.closePath()
      ctx.fill()
    })
  }

  ctx.fillStyle = '#0F1218'
  ctx.beginPath()
  ctx.roundRect(-11, -30, 22, 30, 9)
  ctx.fill()
  ctx.strokeStyle = '#2E3748'
  ctx.lineWidth = 2
  ctx.stroke()
  const tread = ((time * 18) % 10) - 5
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-7, -18 + tread * 0.6)
  ctx.lineTo(7, -18 + tread * 0.6)
  ctx.stroke()
  ;[-13, 13].forEach((px) => {
    ctx.fillStyle = '#64748B'
    ctx.beginPath()
    ctx.roundRect(px - 3.5, -26, 7, 13, 3)
    ctx.fill()
    ctx.fillStyle = '#0F172A'
    ctx.beginPath()
    ctx.arc(px, -20, 2.3, 0, Math.PI * 2)
    ctx.fill()
  })

  ctx.fillStyle = body
  ctx.beginPath()
  ctx.moveTo(-16, -28)
  ctx.lineTo(-22, -46)
  ctx.lineTo(0, -54)
  ctx.lineTo(22, -46)
  ctx.lineTo(16, -28)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 1.6
  ctx.stroke()

  ctx.fillStyle = crashing ? '#FF1E42' : '#EF4444'
  ctx.shadowColor = '#EF4444'
  ctx.shadowBlur = crashing ? 14 : 6
  ctx.beginPath()
  ctx.roundRect(-14, -40, 9, 4, 2)
  ctx.roundRect(5, -40, 9, 4, 2)
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.strokeStyle = '#1E293B'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-25, -52)
  ctx.lineTo(-11, -55)
  ctx.moveTo(11, -55)
  ctx.lineTo(25, -52)
  ctx.stroke()
  ctx.fillStyle = 'rgba(186, 230, 253, 0.65)'
  ctx.beginPath()
  ctx.moveTo(-12, -55)
  ctx.quadraticCurveTo(0, -68, 12, -55)
  ctx.closePath()
  ctx.fill()

  const knee = lean * 28
  ctx.fillStyle = suit
  ctx.beginPath()
  ctx.ellipse(-15 + Math.min(0, knee), -35, 7, 10, -0.35, 0, Math.PI * 2)
  ctx.ellipse(15 + Math.max(0, knee), -35, 7, 10, 0.35, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.translate(lean * 18, -43)
  ctx.rotate(lean * 0.32)
  ctx.fillStyle = suit
  ctx.beginPath()
  ctx.moveTo(-16, 4)
  ctx.quadraticCurveTo(-20, -24, -10, -32)
  ctx.lineTo(10, -32)
  ctx.quadraticCurveTo(20, -24, 16, 4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = stripe
  ctx.beginPath()
  ctx.moveTo(-5, 2)
  ctx.lineTo(-4, -27)
  ctx.lineTo(4, -27)
  ctx.lineTo(5, 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = isPlayer ? '#151515' : '#FEFCF4'
  ctx.font = '700 8px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(isPlayer ? '01' : '06', 0, -10)
  ctx.fillStyle = helmet
  ctx.beginPath()
  ctx.arc(0, -40, 12.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#111827'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.fillStyle = dark
  ctx.beginPath()
  ctx.roundRect(-2.5, -52, 5, 13, 2)
  ctx.fill()
  ctx.fillStyle = '#0F172A'
  ctx.beginPath()
  ctx.roundRect(-9.5, -43, 19, 4.5, 2)
  ctx.fill()
  ctx.restore()

  if (label) {
    ctx.rotate(-lean)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
    ctx.beginPath()
    ctx.roundRect(-42, -112, 84, 20, 6)
    ctx.fill()
    ctx.strokeStyle = '#2D6DC4'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.fillStyle = '#FEFCF4'
    ctx.font = '700 10px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(label, 0, -98)
  }
  ctx.restore()
}

export function MotoRace({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [phase, setPhase] = useState<Phase>('TITLE_MENU')
  const [riderName, setRiderName] = useState('')
  const [nameError, setNameError] = useState('')
  const [lap, setLap] = useState(1)
  const [timeLeft, setTimeLeft] = useState(LAP_SECONDS)
  const [speed, setSpeed] = useState(198)
  const [playerDist, setPlayerDist] = useState(0)
  const [botDist, setBotDist] = useState(0)
  const [nitro, setNitro] = useState(55)
  const [boosting, setBoosting] = useState(false)
  const [, setCrashing] = useState(false)
  const [results, setResults] = useState<LapWinner[]>([])
  const resultsRef = useRef<LapWinner[]>([])
  const [banner, setBanner] = useState<string | null>(null)
  const [raceCount, setRaceCount] = useState(0)
  const [confetti, setConfetti] = useState(0)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keys = useRef({ left: false, right: false })
  const playerX = useRef(0)
  const steer = useRef(0)
  const lean = useRef(0)
  const botX = useRef(0.28)
  const botTarget = useRef(0.28)
  const playerDistRef = useRef(0)
  const botDistRef = useRef(0)
  const track = useRef(0)
  const speedRef = useRef(210)
  const nitroRef = useRef(55)
  const boostUntil = useRef(0)
  const crashUntil = useRef(0)
  const obstacles = useRef<Obstacle[]>([])
  const trees = useRef<Tree[]>([])
  const obstacleId = useRef(1)
  const spawnTimer = useRef(0)
  const hudTimer = useRef(0)
  const lapRef = useRef(1)
  const lapEnd = useRef(0)
  const lapOver = useRef(false)
  const timeout = useRef<number | null>(null)
  const frame = useRef<number | null>(null)
  const lastTime = useRef<number | null>(null)

  const name = riderName.trim() || 'Challenger'
  const rivalUpper = rival.toUpperCase()

  const stopLoop = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current)
      frame.current = null
    }
    lastTime.current = null
    keys.current = { left: false, right: false }
  }, [])

  useEffect(
    () => () => {
      stopLoop()
      if (timeout.current !== null) window.clearTimeout(timeout.current)
    },
    [stopLoop],
  )

  const fireNitro = useCallback(() => {
    if (phase !== 'PLAYING' || lapOver.current || nitroRef.current < 28) return
    nitroRef.current = Math.max(0, nitroRef.current - 45)
    setNitro(Math.round(nitroRef.current))
    boostUntil.current = performance.now() + 2000
    setBoosting(true)
    sfx.nitroBoost(soundOn)
  }, [phase, soundOn])

  useEffect(() => {
    if (phase !== 'PLAYING') return
    const down = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        event.preventDefault()
        keys.current.left = true
      } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        event.preventDefault()
        keys.current.right = true
      } else if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault()
        fireNitro()
      }
    }
    const up = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') keys.current.left = false
      else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') keys.current.right = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      keys.current = { left: false, right: false }
    }
  }, [phase, fireNitro])

  const spawnTrees = useCallback(() => {
    const list: Tree[] = []
    for (let i = 0; i < 24; i++) {
      list.push({ side: i % 2 === 0 ? -1 : 1, offsetX: 1.32 + Math.random() * 0.9, z: 6 + i * 4.5 + Math.random() * 2, heightScale: 0.8 + Math.random() * 0.55 })
    }
    trees.current = list
  }, [])

  const startLap = useCallback(
    (lapNumber: number) => {
      lapRef.current = lapNumber
      setLap(lapNumber)
      playerDistRef.current = 0
      botDistRef.current = 12
      setPlayerDist(0)
      setBotDist(12)
      obstacles.current = []
      spawnTimer.current = 0
      lapOver.current = false
      setBanner(null)
      setTimeLeft(LAP_SECONDS)
      lapEnd.current = performance.now() + LAP_SECONDS * 1000
      lastTime.current = performance.now()
      spawnTrees()
    },
    [spawnTrees],
  )

  const startRace = () => {
    if (!riderName.trim()) {
      setNameError('Enter your rider name before rolling onto the starting grid!')
      sfx.miss(soundOn)
      return
    }
    setNameError('')
    if (timeout.current !== null) window.clearTimeout(timeout.current)
    playerX.current = -0.18
    steer.current = 0
    lean.current = 0
    botX.current = 0.25
    botTarget.current = 0.25
    speedRef.current = 205
    nitroRef.current = 60
    setNitro(60)
    boostUntil.current = 0
    crashUntil.current = 0
    setBoosting(false)
    setCrashing(false)
    resultsRef.current = []
    setResults([])
    setRaceCount((c) => c + 1)
    setPhase('PLAYING')
    startLap(1)
    sfx.engineRev(soundOn)
  }

  useEffect(() => {
    if (phase !== 'PLAYING') {
      stopLoop()
      return
    }

    const project = (y: number, curve: number) => {
      const depth = Math.max(0.015, (y - HORIZON) / 264)
      const perspective = depth ** 1.08
      const bend = curve * (1 - depth) ** 2.15 * 195
      const shift = -playerX.current * 145 * perspective
      return { depth, centerX: W / 2 + bend + shift, halfW: 28 + 324.6 * perspective }
    }

    const loop = (now: number) => {
      if (lastTime.current === null) lastTime.current = now
      const dt = Math.min(0.05, (now - lastTime.current) / 1000)
      lastTime.current = now
      const isBoosting = now < boostUntil.current
      const isCrashing = now < crashUntil.current
      const remaining = lapOver.current ? 0 : Math.max(0, lapEnd.current - now)
      const curve = Math.sin(track.current * 0.015 + lapRef.current) * 0.78 + Math.cos(track.current * 0.008) * 0.42

      if (!lapOver.current) {
        let input = 0
        if (keys.current.left) input -= 1
        if (keys.current.right) input += 1
        steer.current += (input * 1.65 - steer.current) * Math.min(1, dt * 11)
        const drift = -curve * 0.24 * (speedRef.current / 250)
        playerX.current = Math.max(-1.12, Math.min(1.12, playerX.current + (steer.current + drift) * dt))
        const targetLean = input * 0.39 + steer.current * 0.08
        lean.current += (targetLean - lean.current) * Math.min(1, dt * 10)
        const offRoad = Math.abs(playerX.current) > 0.94
        const targetSpeed = isCrashing ? 122 : isBoosting ? 318 : offRoad ? 182 : 254
        speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 4.5)
        const velocity = speedRef.current * 0.145
        playerDistRef.current += velocity * dt
        track.current += velocity * 1.45 * dt
        const gap = playerDistRef.current - botDistRef.current
        const botVelocity = 255 * 0.145 + Math.sin(now / 620) * 3.1 + Math.max(-2.8, Math.min(4.4, gap * 0.16))
        botDistRef.current += botVelocity * dt
        if (Math.random() < dt * 0.9) botTarget.current = (Math.random() - 0.5) * 1.1
        botX.current += (botTarget.current - botX.current) * Math.min(1, dt * 2.4)
        nitroRef.current = Math.min(100, nitroRef.current + dt * 11.5)

        const treeStep = velocity * 1.48 * dt
        for (const tree of trees.current) {
          tree.z -= treeStep
          if (tree.z < 2.2) {
            tree.z += 108
            tree.offsetX = 1.3 + Math.random() * 0.95
            tree.heightScale = 0.8 + Math.random() * 0.55
          }
        }

        spawnTimer.current += dt
        if (spawnTimer.current >= 0.78) {
          spawnTimer.current = 0
          const lanes = [-0.62, -0.18, 0.22, 0.62]
          obstacles.current.push({
            id: obstacleId.current++,
            laneX: lanes[Math.floor(Math.random() * lanes.length)],
            z: 108,
            kind: Math.random() < 0.36 ? 'boost' : 'barrier',
          })
        }

        const step = velocity * 1.38 * dt
        const kept: Obstacle[] = []
        for (const obstacle of obstacles.current) {
          const z = obstacle.z - step
          if (!obstacle.consumed && z <= 5.2 && z >= 1.5) {
            const reach = obstacle.kind === 'boost' ? 0.32 : 0.25
            if (Math.abs(obstacle.laneX - playerX.current) < reach) {
              if (obstacle.kind === 'barrier') {
                crashUntil.current = now + 950
                speedRef.current = Math.max(115, speedRef.current - 95)
                sfx.crashBump(soundOn)
              } else {
                boostUntil.current = now + 1700
                nitroRef.current = Math.min(100, nitroRef.current + 35)
                sfx.nitroBoost(soundOn)
              }
              obstacle.consumed = true
              continue
            }
          }
          if (z > 0.6) kept.push({ ...obstacle, z })
        }
        obstacles.current = kept

        hudTimer.current += dt
        if (hudTimer.current >= 0.065) {
          hudTimer.current = 0
          setTimeLeft(Math.ceil(remaining / 1000))
          setSpeed(Math.round(speedRef.current))
          setNitro(Math.round(nitroRef.current))
          setBoosting(isBoosting)
          setCrashing(isCrashing)
          setPlayerDist(Math.round(playerDistRef.current))
          setBotDist(Math.round(botDistRef.current))
        }

        if (remaining <= 0) {
          lapOver.current = true
          const userWon = playerDistRef.current >= botDistRef.current
          const lapWinner: LapWinner = userWon ? 'user' : 'bot'
          setPlayerDist(Math.round(playerDistRef.current))
          setBotDist(Math.round(botDistRef.current))
          setTimeLeft(0)
          const next = [...resultsRef.current, lapWinner]
          resultsRef.current = next
          setResults(next)
          if (lapRef.current >= LAPS) {
            const champion = next.filter((r) => r === 'user').length >= 2
            setBanner(userWon ? `CHECKERED FLAG · ${name} took Lap 3!` : `CHECKERED FLAG · ${rival} #06 took Lap 3!`)
            if (champion) {
              setConfetti((c) => c + 1)
              sfx.victory(soundOn)
            } else {
              sfx.miss(soundOn)
            }
            timeout.current = window.setTimeout(() => setPhase('GAME_OVER'), 1450)
          } else {
            const finished = lapRef.current
            setBanner(userWon ? `LAP ${finished} WON BY ${name.toUpperCase()}!` : `LAP ${finished} WON BY ${rivalUpper} #06!`)
            if (userWon) sfx.success(soundOn, 2)
            else sfx.placeBot(soundOn)
            timeout.current = window.setTimeout(() => startLap(finished + 1), 1600)
          }
        }
      }

      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (canvas && ctx) {
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
          canvas.width = W * dpr
          canvas.height = H * dpr
        }
        ctx.save()
        ctx.scale(dpr, dpr)
        const shakeX = isCrashing ? (Math.random() - 0.5) * 9 : isBoosting ? (Math.random() - 0.5) * 2.2 : 0
        const shakeY = isCrashing ? (Math.random() - 0.5) * 7 : isBoosting ? (Math.random() - 0.5) * 1.8 : 0
        ctx.translate(shakeX, shakeY)

        const sky = ctx.createLinearGradient(0, 0, 0, HORIZON)
        sky.addColorStop(0, '#1D4ED8')
        sky.addColorStop(0.55, '#3B82F6')
        sky.addColorStop(0.84, '#F59E0B')
        sky.addColorStop(1, '#FDE68A')
        ctx.fillStyle = sky
        ctx.fillRect(0, 0, W, 170)

        const sunX = W * 0.52 - curve * 35
        const sun = ctx.createRadialGradient(sunX, 118, 6, sunX, 118, 86)
        sun.addColorStop(0, 'rgba(255, 251, 235, 1)')
        sun.addColorStop(0.28, 'rgba(253, 224, 71, 0.85)')
        sun.addColorStop(1, 'rgba(245, 158, 11, 0)')
        ctx.fillStyle = sun
        ctx.beginPath()
        ctx.arc(sunX, 118, 86, 0, Math.PI * 2)
        ctx.fill()

        const cloudShift = (-curve * 26 - playerX.current * 14) % 900
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'
        ;[
          { x: 110, y: 42, w: 120, h: 16 },
          { x: 370, y: 28, w: 150, h: 18 },
          { x: 640, y: 50, w: 135, h: 14 },
        ].forEach((cloud) => {
          ctx.beginPath()
          ctx.ellipse(cloud.x + cloudShift * 0.25, cloud.y, cloud.w * 0.5, cloud.h * 0.5, 0, 0, Math.PI * 2)
          ctx.fill()
        })

        const mountainShift = -curve * 65 - playerX.current * 24
        ctx.fillStyle = '#1E3A8A'
        ctx.beginPath()
        ctx.moveTo(-120, 168)
        for (let mx = -120; mx <= 980; mx += 64) {
          const height = Math.sin((mx - mountainShift) * 0.012) * 34 + Math.cos((mx - mountainShift) * 0.029) * 18 + 42
          ctx.lineTo(mx, HORIZON - Math.max(10, height))
        }
        ctx.lineTo(980, 168)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#14532D'
        ctx.beginPath()
        ctx.moveTo(-120, 168)
        for (let mx = -120; mx <= 980; mx += 50) {
          const height = Math.sin((mx - mountainShift * 1.45) * 0.019 + 1.4) * 16 + Math.cos((mx - mountainShift * 1.45) * 0.04) * 8 + 20
          ctx.lineTo(mx, HORIZON - Math.max(4, height))
        }
        ctx.lineTo(980, 168)
        ctx.closePath()
        ctx.fill()

        for (let y = HORIZON; y < H; y += 3) {
          const { depth, centerX, halfW } = project(y, curve)
          const stripe = Math.floor(track.current * 0.36 + (1 / depth) * 1.45) % 2 === 0
          ctx.fillStyle = stripe ? '#166534' : '#15803D'
          ctx.fillRect(0, y, W, 4)
          const rumble = Math.max(3, halfW * 0.115)
          ctx.fillStyle = stripe ? '#E11D48' : '#FEFCF4'
          ctx.fillRect(centerX - halfW - rumble, y, halfW * 2 + rumble * 2, 4)
          ctx.fillStyle = stripe ? '#1B2230' : '#232C3D'
          ctx.fillRect(centerX - halfW, y, halfW * 2, 4)
          const edge = Math.max(1.5, halfW * 0.025)
          ctx.fillStyle = 'rgba(254, 252, 244, 0.72)'
          ctx.fillRect(centerX - halfW + edge, y, edge, 4)
          ctx.fillRect(centerX + halfW - edge * 2, y, edge, 4)
          if (stripe && depth > 0.04) {
            const lane = Math.max(1.5, halfW * 0.032)
            ctx.fillStyle = '#FAD13B'
            ctx.fillRect(centerX - lane * 0.5, y, lane, 4)
          }
        }

        const place = (laneX: number, z: number) => {
          const sy = HORIZON + Math.max(0.015, Math.min(1.05, 5.2 / Math.max(1.5, z))) * 264
          const { centerX, halfW } = project(sy, curve)
          return { sx: centerX + laneX * halfW, sy, scale: Math.max(0.08, Math.min(1.45, halfW / 245)) }
        }

        const sprites: { z: number; draw: () => void }[] = []
        for (const tree of trees.current) {
          sprites.push({
            z: tree.z,
            draw: () => {
              const { sx, sy, scale } = place(tree.side * tree.offsetX, tree.z)
              if (sy <= 168) return
              const th = 115 * scale * tree.heightScale
              const tw = 48 * scale * tree.heightScale
              ctx.fillStyle = '#5C3A21'
              ctx.fillRect(sx - tw * 0.1, sy - th * 0.22, tw * 0.2, th * 0.22)
              ctx.fillStyle = '#0F5132'
              ctx.beginPath()
              ctx.moveTo(sx, sy - th)
              ctx.lineTo(sx - tw * 0.52, sy - th * 0.18)
              ctx.lineTo(sx + tw * 0.52, sy - th * 0.18)
              ctx.closePath()
              ctx.fill()
              ctx.fillStyle = '#198754'
              ctx.beginPath()
              ctx.moveTo(sx, sy - th * 0.92)
              ctx.lineTo(sx - tw * 0.36, sy - th * 0.48)
              ctx.lineTo(sx + tw * 0.36, sy - th * 0.48)
              ctx.closePath()
              ctx.fill()
            },
          })
        }
        for (const obstacle of obstacles.current) {
          sprites.push({
            z: obstacle.z,
            draw: () => {
              const { sx, sy, scale } = place(obstacle.laneX, obstacle.z)
              if (sy <= 169) return
              ctx.save()
              ctx.translate(sx, sy)
              if (obstacle.kind === 'boost') {
                const bw = 56 * scale
                const bh = 20 * scale
                ctx.fillStyle = 'rgba(250, 209, 59, 0.92)'
                ctx.strokeStyle = '#2D6DC4'
                ctx.lineWidth = Math.max(1, 2 * scale)
                ctx.beginPath()
                ctx.moveTo(-bw * 0.45, 0)
                ctx.lineTo(-bw * 0.15, -bh)
                ctx.lineTo(bw * 0.15, -bh)
                ctx.lineTo(bw * 0.45, 0)
                ctx.closePath()
                ctx.fill()
                ctx.stroke()
                if (scale > 0.22) {
                  ctx.fillStyle = '#151515'
                  ctx.font = `700 ${Math.round(13 * scale)}px sans-serif`
                  ctx.textAlign = 'center'
                  ctx.fillText('⚡', 0, -bh * 0.25)
                }
              } else {
                const bw = 54 * scale
                const bh = 32 * scale
                ctx.fillStyle = 'rgba(15,23,42,0.3)'
                ctx.beginPath()
                ctx.ellipse(0, 1, bw * 0.55, bh * 0.16, 0, 0, Math.PI * 2)
                ctx.fill()
                ctx.fillStyle = '#EA580C'
                ctx.beginPath()
                ctx.roundRect(-bw * 0.5, -bh, bw, bh, Math.max(2, 4 * scale))
                ctx.fill()
                ctx.fillStyle = '#FEFCF4'
                ctx.fillRect(-bw * 0.42, -bh * 0.64, bw * 0.84, bh * 0.26)
                ctx.strokeStyle = '#151515'
                ctx.lineWidth = Math.max(1, 1.5 * scale)
                ctx.strokeRect(-bw * 0.5, -bh, bw, bh)
              }
              ctx.restore()
            },
          })
        }
        if (remaining <= 4000) {
          const gz = Math.max(2.5, (remaining / 4000) * 85)
          sprites.push({
            z: gz,
            draw: () => {
              const left = place(-1.05, gz)
              const right = place(1.05, gz)
              const s = left.scale
              const pole = 128 * s
              ctx.fillStyle = '#2D6DC4'
              ctx.fillRect(left.sx - 6 * s, left.sy - pole, 12 * s, pole)
              ctx.fillRect(right.sx - 6 * s, right.sy - pole, 12 * s, pole)
              const bannerH = 26 * s
              const span = right.sx - left.sx
              ctx.fillStyle = '#FEFCF4'
              ctx.fillRect(left.sx, left.sy - pole, span, bannerH)
              const cell = span / 12
              ctx.fillStyle = '#151515'
              for (let i = 0; i < 12; i++) {
                ctx.fillRect(left.sx + i * cell, left.sy - pole + (i % 2 === 0 ? 0 : bannerH * 0.5), cell, bannerH * 0.5)
              }
            },
          })
        }
        const gap = botDistRef.current - playerDistRef.current
        if (gap >= -3.5 && gap <= 55) {
          const bz = Math.max(3.6, 5.4 + gap * 1.35)
          sprites.push({
            z: bz,
            draw: () => {
              const { sx, sy, scale } = place(botX.current, bz)
              if (sy <= 170) return
              const label = gap >= 0 ? `${rivalUpper.slice(0, 8)} #06 +${Math.round(gap)}m` : `${rivalUpper.slice(0, 8)} #06`
              drawRider(ctx, sx, sy, scale * 1.15, curve * 0.28, false, false, false, now / 1000, scale > 0.25 ? label : undefined)
            },
          })
        }
        sprites.sort((a, b) => b.z - a.z)
        for (const sprite of sprites) sprite.draw()

        drawRider(
          ctx,
          W / 2 + playerX.current * 145 * 0.22,
          412 + (isBoosting ? Math.sin(now * 0.05) * 1.8 : Math.sin(now * 0.025) * 0.8),
          1.36,
          lean.current,
          true,
          isBoosting,
          isCrashing,
          now / 1000,
        )

        if (isBoosting || speedRef.current > 245) {
          const alpha = isBoosting ? 0.34 : 0.14
          ctx.strokeStyle = isBoosting ? `rgba(250, 209, 59, ${alpha})` : `rgba(254, 252, 244, ${alpha})`
          ctx.lineWidth = isBoosting ? 2.4 : 1.4
          for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2 + now * 0.002
            const inner = 230 + ((now * 0.4 + i * 37) % 90)
            const outer = inner + (isBoosting ? 75 : 42)
            ctx.beginPath()
            ctx.moveTo(W / 2 + Math.cos(angle) * inner, 236 + Math.sin(angle) * inner * 0.55)
            ctx.lineTo(W / 2 + Math.cos(angle) * outer, 236 + Math.sin(angle) * outer * 0.55)
            ctx.stroke()
          }
        }
        if (isCrashing) {
          ctx.fillStyle = 'rgba(225, 29, 72, 0.18)'
          ctx.fillRect(0, 0, W, H)
        }
        ctx.restore()
      }

      frame.current = requestAnimationFrame(loop)
    }

    frame.current = requestAnimationFrame(loop)
    return () => stopLoop()
  }, [name, phase, rival, rivalUpper, soundOn, startLap, stopLoop])

  const primaryButton =
    'font-mori-semibold inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg bg-[#2D6DC4] text-xs uppercase tracking-[0.1em] text-[#FEFCF4] shadow-md hover:bg-[#151515]'

  if (phase === 'TITLE_MENU') {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-2 text-center">
        <p className="font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#9BA1A5]">[ 3 LAPS · 30 SECONDS PER LAP · 3D ALPINE HIGHWAY GP ]</p>
        <h3 className="font-writer mt-1.5 text-3xl tracking-[-0.03em] text-[#2D6DC4] sm:text-4xl">Mountain Moto GP vs {rival}</h3>
        <div className="mt-5 grid w-full max-w-xl grid-cols-1 gap-4 text-left sm:grid-cols-2">
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#2D6DC4]/30 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">{rivalUpper}&apos;S CHOSEN BIKE</p>
              <span className="font-mono-code rounded bg-[#2D6DC4]/10 px-2 py-0.5 text-[10px] font-bold text-[#2D6DC4]">#06 READY</span>
            </div>
            <div className="my-2.5 flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#2D6DC4]/25 bg-[#FEFCF4]">
                <BikeIcon primary="#2D6DC4" accent="#FAD13B" numberTag="06" />
              </div>
              <div>
                <p className="font-writer text-lg leading-tight text-[#2D6DC4]">Cobalt Apex 900 GP</p>
                <p className="font-mori mt-0.5 text-xs text-[#151515]/70">Selected by {rival} · 260 km/h Trim</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-xl border-2 border-[#2D6DC4] bg-[#FAD13B]/25 p-4">
            <label htmlFor="moto-racer-name" className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">
              YOUR SUPERBIKE (#01) · ENTER NAME
            </label>
            <div className="mt-2">
              <input
                id="moto-racer-name"
                type="text"
                maxLength={18}
                value={riderName}
                onChange={(event) => {
                  setRiderName(event.target.value)
                  if (nameError) setNameError('')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') startRace()
                }}
                placeholder="Your rider name (e.g., Kabir)"
                className="font-mori w-full rounded-lg border border-[#2D6DC4]/45 bg-white px-3 py-2.5 text-sm text-[#151515] placeholder:text-[#9BA1A5] focus:border-[#2D6DC4] focus:outline-none"
              />
            </div>
            {nameError ? (
              <p className="font-mori mt-1.5 text-[11px] font-semibold text-[#E11D48]">{nameError}</p>
            ) : (
              <p className="font-mori mt-1.5 text-[11px] text-[#151515]/65">Carve corners with Canary Gold #01 & outrun {rival} across 3 laps.</p>
            )}
          </div>
        </div>
        <p className="font-writer-text mt-4 max-w-lg text-sm text-[#151515]/75">
          Hold <strong>← / →</strong> (or <strong>A / D</strong>) to lean into curves, dodge orange barricades, hit <strong>⚡ Nitro strips</strong>,
          and fire <strong>Space</strong> to blast past 300 km/h.
        </p>
        <motion.button type="button" whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} onClick={startRace} className={cn(primaryButton, 'mt-6 px-8 py-3.5')}>
          Rev Engine & Start 3-Lap Race →
        </motion.button>
      </motion.div>
    )
  }

  if (phase === 'GAME_OVER') {
    const userLaps = results.filter((r) => r === 'user').length
    const botLaps = results.filter((r) => r === 'bot').length
    const champion = userLaps >= 2
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative flex flex-col items-center justify-center py-4 text-center">
        <Confetti triggerKey={confetti} />
        <p className="font-mono-code text-[11px] uppercase tracking-[0.12em] text-[#9BA1A5]">[ 3-LAP FINAL PODIUM ]</p>
        <h3 className="font-writer mt-2 text-3xl text-[#2D6DC4] sm:text-4xl">
          {champion ? `Congratulations, ${name}!` : `${rival} #06 Takes the Checkered Flag!`}
        </h3>
        <p className="font-writer-text mt-3 max-w-lg text-base leading-relaxed text-[#151515]/85 sm:text-lg">
          {champion
            ? `Unbelievable riding, ${name}! You leaned cleanly through every bend and beat ${rival}'s Cobalt Apex #06 (${userLaps}–${botLaps} over 3 laps).`
            : TAUNTS[raceCount % TAUNTS.length](name, rival)}
        </p>
        <div className="font-mono-code mt-6 grid grid-cols-3 gap-4 border-y border-[#2D6DC4]/20 px-6 py-4 text-xs tabular-nums">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <p className="text-[10px] uppercase text-[#9BA1A5]">Lap {index + 1} (30s)</p>
              <p className={cn('mt-1 font-bold', results[index] === 'user' ? 'text-[#2D6DC4]' : 'text-[#151515]')}>
                {results[index] === 'user' ? name : `${rival} #06`}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <motion.button type="button" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={startRace} className={cn(primaryButton, 'px-7 py-3 tracking-[0.08em]')}>
            Race Again
          </motion.button>
          <button
            type="button"
            onClick={() => setPhase('TITLE_MENU')}
            className="font-mori inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-lg border border-[#2D6DC4]/40 bg-white px-5 py-3 text-xs uppercase tracking-[0.08em] text-[#2D6DC4] hover:border-[#2D6DC4]"
          >
            Change Rider Name
          </button>
        </div>
      </motion.div>
    )
  }

  const lead = playerDist - botDist
  const leading = lead >= 0
  const hold = (side: 'left' | 'right', value: boolean) => () => {
    keys.current[side] = value
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[780px] select-none overflow-hidden rounded-2xl border-2 border-[#2D6DC4] bg-[#0F172A] shadow-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-b from-[#0F172A]/85 via-[#0F172A]/50 to-transparent px-4 py-3 text-white">
          <div className="font-mono-code flex items-center gap-2.5 text-xs tabular-nums sm:gap-3 sm:text-sm">
            <span className="rounded bg-[#2D6DC4] px-2 py-0.5 font-bold text-[#FEFCF4]">
              LAP {lap}/{LAPS}
            </span>
            <span className={cn('rounded px-2 py-0.5 font-bold', timeLeft <= 7 ? 'bg-[#E11D48] text-white' : 'bg-[#FAD13B] text-[#151515]')}>{timeLeft}s</span>
            <span className={cn('rounded px-2 py-0.5 font-bold', leading ? 'bg-[#10B981]/90 text-white' : 'bg-white/20 text-[#FEFCF4]')}>
              {leading ? '1ST' : '2ND'} · {lead >= 0 ? `+${lead}m` : `${lead}m`}
            </span>
          </div>
          <div className="font-mono-code flex items-center gap-3 text-xs tabular-nums sm:text-sm">
            <span className="rounded bg-black/55 px-2.5 py-0.5 font-bold text-[#FAD13B]">{speed} km/h</span>
            <div className="hidden items-center gap-1.5 rounded bg-black/55 px-2 py-1 sm:flex">
              <span className="text-[10px] text-[#38BDF8]">⚡</span>
              <div className="h-2 w-16 overflow-hidden rounded-full bg-white/20">
                <div style={{ width: `${nitro}%` }} className="h-full bg-[#FAD13B] transition-all duration-100" />
              </div>
            </div>
          </div>
        </div>
        <canvas ref={canvasRef} className="block aspect-[820/430] w-full bg-[#1D4ED8]" />
        <AnimatePresence>
          {banner && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0F172A]/82 px-4 text-center backdrop-blur-xs"
            >
              <p className="font-mono-code text-[11px] uppercase tracking-[0.14em] text-[#FAD13B]">[ TELEMETRY SPLIT ]</p>
              <p className="font-writer mt-1 text-2xl text-[#FEFCF4] sm:text-3xl">{banner}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4 flex w-full max-w-[780px] flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          {(['left', 'right'] as const).map((side) => (
            <button
              key={side}
              type="button"
              onPointerDown={hold(side, true)}
              onPointerUp={hold(side, false)}
              onPointerLeave={hold(side, false)}
              onPointerCancel={hold(side, false)}
              className="font-mori-semibold cursor-pointer touch-none select-none rounded-lg border-2 border-[#2D6DC4]/35 bg-white px-4 py-2.5 text-xs uppercase text-[#2D6DC4] active:bg-[#2D6DC4] active:text-white"
            >
              {side === 'left' ? '◀ Lean Left (←)' : 'Lean Right (→) ▶'}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={fireNitro}
          disabled={nitro < 28 || boosting}
          className="font-mori-semibold inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border-2 border-[#2D6DC4] bg-[#FAD13B] px-5 py-2.5 text-xs uppercase tracking-[0.06em] text-[#151515] transition-transform active:scale-95 disabled:opacity-45"
        >
          <span>⚡ Nitro ({nitro}%) · Space</span>
        </button>
      </div>
    </div>
  )
}
