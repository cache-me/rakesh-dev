'use client'

import { useCallback, useEffect, useState } from 'react'

import type { ExplainAudience, ProjectExplanation } from '@/app/api/explain-project/route'
import { cn } from '@/lib/utils'

const AUDIENCES: { id: ExplainAudience; label: string; hint: string }[] = [
  { id: 'recruiter', label: 'Recruiter', hint: 'Plain language & results' },
  { id: 'cto', label: 'CTO', hint: 'Impact & architecture' },
  { id: 'engineer', label: 'Engineer', hint: 'Stack & implementation' },
]

export function ProjectExplainer({ slug }: { slug: string }) {
  const [audience, setAudience] = useState<ExplainAudience>('recruiter')
  const [cache, setCache] = useState<Partial<Record<ExplainAudience, ProjectExplanation>>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(
    async (target: ExplainAudience) => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/explain-project', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ slug, audience: target }),
        })
        const data = (await res.json()) as ProjectExplanation & { error?: string }
        if (!res.ok) setError(data.error || 'Could not explain this project.')
        else setCache((prev) => ({ ...prev, [target]: data }))
      } catch {
        setError('Network error. Please try again.')
      } finally {
        setLoading(false)
      }
    },
    [slug],
  )

  useEffect(() => {
    if (!cache[audience]) void load(audience)
  }, [audience, cache, load])

  const current = cache[audience]

  return (
    <div className="rounded-2xl border border-[#2D6DC4]/20 bg-[#F1EFED]/60 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
          [ AI EXPLAINER · READ THIS PROJECT AS A… ]
        </p>
        <div className="flex gap-2">
          {AUDIENCES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAudience(a.id)}
              title={a.hint}
              className={cn(
                'font-mono-code cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] transition-colors',
                audience === a.id
                  ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]'
                  : 'border-[#2D6DC4]/30 bg-[#FEFCF4] text-[#2D6DC4] hover:bg-[#2D6DC4]/10',
              )}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 min-h-[140px] rounded-xl border border-[#9BA1A5]/25 bg-[#FEFCF4] p-5">
        {loading && !current ? (
          <div className="space-y-2.5">
            <div className="h-3 w-3/4 animate-pulse rounded bg-[#9BA1A5]/20" />
            <div className="h-3 w-full animate-pulse rounded bg-[#9BA1A5]/20" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-[#9BA1A5]/20" />
          </div>
        ) : error && !current ? (
          <p className="font-mono-code text-xs text-rose-600">{error}</p>
        ) : current ? (
          <>
            <p className="font-writer-text whitespace-pre-wrap text-[15px] leading-relaxed text-[#151515]/90">{current.text}</p>
            <p className="font-mono-code mt-3 text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">
              {current.source === 'claude' ? 'Written by Claude from this case study' : 'Summary from case-study data'}
            </p>
          </>
        ) : null}
      </div>
    </div>
  )
}
