let audioContext: AudioContext | null = null

function getContext() {
  if (typeof window === 'undefined') return null
  if (!audioContext) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    audioContext = new Ctor()
  }
  if (audioContext.state === 'suspended') audioContext.resume().catch(() => {})
  return audioContext
}

function tone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
  try {
    const ctx = getContext()
    if (!ctx) return
    const start = ctx.currentTime + delay
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + duration + 0.02)
  } catch {
    // Audio is optional; ignore browsers that block it.
  }
}

export const sfx = {
  click(on: boolean) {
    if (on) tone(540, 0.07, 'triangle', 0.06)
  },
  placeUser(on: boolean) {
    if (!on) return
    tone(440, 0.09, 'sine', 0.07)
    tone(660, 0.11, 'sine', 0.05, 0.045)
  },
  placeBot(on: boolean) {
    if (on) tone(330, 0.1, 'triangle', 0.065)
  },
  success(on: boolean, streak = 1) {
    if (!on) return
    const base = 523.25 * Math.min(1.5, 1 + (streak - 1) * 0.06)
    tone(base, 0.12, 'sine', 0.07, 0)
    tone(base * 1.25, 0.16, 'sine', 0.06, 0.07)
  },
  victory(on: boolean) {
    if (!on) return
    tone(523.25, 0.12, 'triangle', 0.07, 0)
    tone(659.25, 0.12, 'triangle', 0.07, 0.09)
    tone(783.99, 0.24, 'triangle', 0.075, 0.18)
  },
  miss(on: boolean) {
    if (!on) return
    tone(240, 0.14, 'sawtooth', 0.05, 0)
    tone(175, 0.2, 'sawtooth', 0.045, 0.09)
  },
  engineRev(on: boolean) {
    if (!on) return
    tone(135, 0.14, 'sawtooth', 0.045, 0)
    tone(190, 0.18, 'sawtooth', 0.05, 0.1)
    tone(265, 0.22, 'sawtooth', 0.05, 0.22)
  },
  nitroBoost(on: boolean) {
    if (!on) return
    tone(220, 0.16, 'sawtooth', 0.05, 0)
    tone(340, 0.22, 'triangle', 0.06, 0.05)
    tone(520, 0.26, 'sine', 0.055, 0.11)
  },
  crashBump(on: boolean) {
    if (!on) return
    tone(110, 0.18, 'sawtooth', 0.075, 0)
    tone(75, 0.24, 'square', 0.055, 0.06)
  },
}
