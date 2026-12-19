'use client'

import { useEffect, useState } from 'react'

import { sfx } from '../sound'

const SNIPPETS = [
  'const deploy = async (app: string) => await fetch(`/api/ship/${app}`, { method: "POST" });',
  'SELECT id, title FROM projects WHERE featured = true ORDER BY created_at DESC LIMIT 5;',
  'export function useDebounce<T>(value: T, delay = 300): T { return value; }',
]

export function CodeTyper({ soundOn, rival }: { soundOn: boolean; rival: string }) {
  const [snippetIdx, setSnippetIdx] = useState(0)
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finishedAt, setFinishedAt] = useState<number | null>(null)

  const target = SNIPPETS[snippetIdx]

  useEffect(() => {
    if (typed === target && startedAt && !finishedAt) {
      setFinishedAt(Date.now())
      sfx.click(soundOn)
    }
  }, [typed, target, startedAt, finishedAt, soundOn])

  const elapsedSec = startedAt ? Math.max(1, ((finishedAt ?? Date.now()) - startedAt) / 1000) : 0
  const words = typed.trim().length / 5
  const wpm = startedAt ? Math.round((words / elapsedSec) * 60) : 0

  let correct = 0
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++
  }
  const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100

  const nextSnippet = () => {
    sfx.click(soundOn)
    setSnippetIdx((i) => (i + 1) % SNIPPETS.length)
    setTyped('')
    setStartedAt(null)
    setFinishedAt(null)
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#2D6DC4]/20 bg-white px-4 py-3">
        <div className="font-mono-code text-xs text-[#2D6DC4]">
          WPM: <strong>{wpm}</strong> · ACCURACY: <strong>{accuracy}%</strong>
        </div>
        <button
          type="button"
          onClick={nextSnippet}
          className="font-mori-semibold cursor-pointer rounded-md bg-[#FAD13B] px-3 py-1 text-[11px] uppercase tracking-[0.06em] text-[#151515]"
        >
          Next Snippet →
        </button>
      </div>

      <div className="font-mono-code rounded-xl border border-[#2D6DC4]/25 bg-[#151515] p-5 text-sm leading-relaxed">
        {target.split('').map((ch, i) => {
          const state = i < typed.length ? (typed[i] === ch ? 'text-emerald-400' : 'bg-rose-500/40 text-rose-200') : 'text-[#FEFCF4]/55'
          return (
            <span key={i} className={state}>
              {ch}
            </span>
          )
        })}
      </div>

      <textarea
        rows={3}
        value={typed}
        disabled={Boolean(finishedAt)}
        onChange={(e) => {
          if (!startedAt) setStartedAt(Date.now())
          setTyped(e.target.value)
        }}
        placeholder="Start typing the code snippet above…"
        className="font-mono-code mt-4 w-full rounded-xl border-2 border-[#2D6DC4]/30 bg-white p-4 text-sm text-[#151515] outline-none focus:border-[#2D6DC4]"
      />

      {finishedAt && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-50 p-4 text-center text-sm text-emerald-900">
          ⚡ Finished at <strong>{wpm} WPM</strong> ({accuracy}% accuracy)!{' '}
          {wpm >= 55 ? `Faster than ${rival}!` : `Beat 55 WPM to top ${rival}'s score.`}
        </div>
      )}
    </div>
  )
}
