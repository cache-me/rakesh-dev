'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

const STORAGE_KEY = 'rs_portfolio_audio'

// Warm, feel-good maj7 / 6th ambient chord progression (Fmaj7 -> G6 -> Em7 -> Am7)
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 329.63], // G6
  [164.81, 196.0, 246.94, 293.66], // Em7
  [220.0, 261.63, 329.63, 392.0], // Am7
]

const MELODY_NOTES = [523.25, 587.33, 659.25, 783.99, 659.25, 523.25, 440.0, 587.33]

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  return Ctor ? new Ctor() : null
}

export function AmbientAudio() {
  const [enabled, setEnabled] = useState(true)
  const [playing, setPlaying] = useState(false)

  const ctxRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const timerRef = useRef<number | null>(null)
  const stepRef = useRef(0)
  const enabledRef = useRef(true)
  const suppressedRef = useRef(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'off') {
        setEnabled(false)
        enabledRef.current = false
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const ensureContext = useCallback(() => {
    if (!ctxRef.current) {
      const ctx = getAudioContext()
      if (!ctx) return null
      const master = ctx.createGain()
      master.gain.value = 0.0001
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 1150
      filter.Q.value = 0.7
      filter.connect(master)
      master.connect(ctx.destination)
      ctxRef.current = ctx
      masterRef.current = master
      ;(ctx as unknown as { _filter: BiquadFilterNode })._filter = filter
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {})
    }
    return ctxRef.current
  }, [])

  const playClickSound = useCallback(() => {
    if (!enabledRef.current) return
    const ctx = ensureContext()
    if (!ctx) return
    try {
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(640, now)
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.032)
      gain.gain.setValueAtTime(0.055, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.04)
    } catch {
      // ignore audio errors
    }
  }, [ensureContext])

  const scheduleChord = useCallback(() => {
    const ctx = ctxRef.current
    if (!ctx || !enabledRef.current) return
    const filter = (ctx as unknown as { _filter?: BiquadFilterNode })._filter
    if (!filter) return

    const now = ctx.currentTime
    const chord = CHORDS[stepRef.current % CHORDS.length]
    const duration = 3.4

    // Soft warm pad chord
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = i % 2 === 0 ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(freq, now)
      osc.detune.setValueAtTime((i - 1.5) * 4, now)

      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(0.18 / chord.length, now + 0.85)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

      osc.connect(gain)
      gain.connect(filter)
      osc.start(now)
      osc.stop(now + duration + 0.1)
    })

    // Occasional gentle bell note
    const note = MELODY_NOTES[stepRef.current % MELODY_NOTES.length]
    const bell = ctx.createOscillator()
    const bellGain = ctx.createGain()
    bell.type = 'sine'
    const bellStart = now + 1.15
    bell.frequency.setValueAtTime(note, bellStart)
    bellGain.gain.setValueAtTime(0.0001, bellStart)
    bellGain.gain.linearRampToValueAtTime(0.045, bellStart + 0.08)
    bellGain.gain.exponentialRampToValueAtTime(0.0001, bellStart + 1.6)
    bell.connect(bellGain)
    bellGain.connect(filter)
    bell.start(bellStart)
    bell.stop(bellStart + 1.7)

    stepRef.current += 1
  }, [])

  const startMusic = useCallback(() => {
    if (!enabledRef.current || suppressedRef.current || timerRef.current !== null) return
    const ctx = ensureContext()
    const master = masterRef.current
    if (!ctx || !master) return

    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
    master.gain.linearRampToValueAtTime(0.22, now + 1.2)

    scheduleChord()
    timerRef.current = window.setInterval(scheduleChord, 3200)
    setPlaying(true)
  }, [ensureContext, scheduleChord])

  const stopMusic = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    const ctx = ctxRef.current
    const master = masterRef.current
    if (ctx && master) {
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.4)
    }
    setPlaying(false)
  }, [])

  // Global mouse click sound + auto-start ambient music on first interaction
  useEffect(() => {
    const onPointerDown = () => {
      if (!enabledRef.current) return
      playClickSound()
      if (timerRef.current === null) {
        startMusic()
      }
    }
    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, { capture: true })
    }
  }, [playClickSound, startMusic])

  // Pause the ambient loop while a song is playing elsewhere on the page
  useEffect(() => {
    const onMusic = (event: Event) => {
      const { playing: songPlaying } = (event as CustomEvent<{ playing: boolean }>).detail
      suppressedRef.current = songPlaying
      if (songPlaying) stopMusic()
    }
    window.addEventListener('rs:music', onMusic)
    return () => window.removeEventListener('rs:music', onMusic)
  }, [stopMusic])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current)
    }
  }, [])

  const toggle = () => {
    const next = !enabled
    setEnabled(next)
    enabledRef.current = next
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    } catch {
      // ignore
    }
    if (next) {
      playClickSound()
      startMusic()
    } else {
      stopMusic()
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? 'Mute background music and click sounds' : 'Play background music and click sounds'}
      title={enabled ? 'Sound On (Click to mute)' : 'Sound Off (Click to play)'}
      className={cn(
        'font-mono-code fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-3.5 py-2 text-[11px] uppercase tracking-[0.08em] shadow-[0_8px_24px_rgba(21,21,21,0.12)] backdrop-blur-md transition-all duration-200 hover:scale-[1.03]',
        enabled
          ? 'border-[#2D6DC4]/30 bg-[#FEFCF4]/90 text-[#2D6DC4] hover:border-[#2D6DC4]'
          : 'border-[#9BA1A5]/35 bg-[#FEFCF4]/80 text-[#9BA1A5] hover:border-[#2D6DC4] hover:text-[#2D6DC4]',
      )}
    >
      <span aria-hidden="true" className="flex h-3 items-end gap-[2.5px]">
        {[0, 1, 2].map((bar) => (
          <span
            key={bar}
            className={cn(
              'w-[2.5px] rounded-full transition-all duration-300',
              enabled && playing ? 'bg-[#2D6DC4] animate-pulse' : 'bg-current opacity-50',
            )}
            style={{
              height: enabled && playing ? (bar === 1 ? '12px' : bar === 0 ? '8px' : '10px') : '4px',
              animationDelay: `${bar * 180}ms`,
            }}
          />
        ))}
      </span>
      <span>{enabled ? (playing ? 'Music On' : 'Sound Ready') : 'Sound Off'}</span>
    </button>
  )
}
