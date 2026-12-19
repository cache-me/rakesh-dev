'use client'

import { useCallback, useState } from 'react'

import { cn } from '@/lib/utils'
import { sfx } from '../sound'

const PADS = [
  { id: 0, label: 'Blue', base: 'bg-[#2D6DC4]/75', lit: 'bg-[#2D6DC4] scale-105 ring-4 ring-[#2D6DC4]/40' },
  { id: 1, label: 'Yellow', base: 'bg-[#FAD13B]/75', lit: 'bg-[#FAD13B] scale-105 ring-4 ring-[#FAD13B]/50' },
  { id: 2, label: 'Green', base: 'bg-emerald-500/75', lit: 'bg-emerald-400 scale-105 ring-4 ring-emerald-400/50' },
  { id: 3, label: 'Rose', base: 'bg-rose-500/75', lit: 'bg-rose-400 scale-105 ring-4 ring-rose-400/50' },
]

export function SimonSays({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [sequence, setSequence] = useState<number[]>([])
  const [step, setStep] = useState(0)
  const [litPad, setLitPad] = useState<number | null>(null)
  const [showing, setShowing] = useState(false)
  const [status, setStatus] = useState('Press Start to watch the color sequence')
  const [best, setBest] = useState(0)

  const playSequence = useCallback(
    (seq: number[]) => {
      setShowing(true)
      setStatus(`Watch round ${seq.length}…`)
      seq.forEach((pad, idx) => {
        window.setTimeout(() => {
          setLitPad(pad)
          sfx.click(soundOn)
        }, idx * 550 + 250)
        window.setTimeout(() => {
          setLitPad(null)
        }, idx * 550 + 500)
      })
      window.setTimeout(() => {
        setShowing(false)
        setStep(0)
        setStatus('Your turn — repeat the sequence!')
      }, seq.length * 550 + 300)
    },
    [soundOn],
  )

  const start = () => {
    const first = [Math.floor(Math.random() * 4)]
    setSequence(first)
    playSequence(first)
  }

  const press = (padId: number) => {
    if (showing || sequence.length === 0) return
    sfx.click(soundOn)
    setLitPad(padId)
    window.setTimeout(() => setLitPad(null), 180)

    if (padId !== sequence[step]) {
      setStatus(`Wrong pad! Reached Round ${sequence.length}. Beat ${rival}'s Round 6!`)
      setSequence([])
      return
    }

    if (step + 1 === sequence.length) {
      setBest((b) => Math.max(b, sequence.length))
      const next = [...sequence, Math.floor(Math.random() * 4)]
      setSequence(next)
      window.setTimeout(() => playSequence(next), 500)
    } else {
      setStep((s) => s + 1)
    }
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-2.5">
        <span className="font-mono-code text-xs text-[#2D6DC4]">
          ROUND: <strong>{sequence.length}</strong> · BEST: <strong>{best}</strong>
        </span>
        <button
          type="button"
          onClick={start}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase text-[#151515]"
        >
          {sequence.length > 0 ? 'Restart' : 'Start'}
        </button>
      </div>

      <p className="font-mono-code mb-3 text-xs text-[#2D6DC4]">{status}</p>

      <div className="mx-auto grid max-w-[260px] grid-cols-2 gap-3 rounded-2xl border-2 border-[#2D6DC4] bg-[#151515] p-4">
        {PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => press(p.id)}
            aria-label={p.label}
            className={cn(
              'h-24 cursor-pointer rounded-xl transition-all',
              litPad === p.id ? p.lit : p.base,
            )}
          />
        ))}
      </div>
    </div>
  )
}
