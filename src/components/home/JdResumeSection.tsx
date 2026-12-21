'use client'

import { useState } from 'react'

import type { JdResumeResult } from '@/app/api/jd-resume/route'

const SAMPLE_JD =
  'We need a Senior Full-Stack Engineer (TypeScript, Next.js, Node.js, PostgreSQL, Docker) to own end-to-end product features, design scalable APIs, and ship LLM-powered experiences with excellent UI performance.'

export function JdResumeSection() {
  const [jd, setJd] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<JdResumeResult | null>(null)
  const [copied, setCopied] = useState(false)

  const generate = async (textToRun?: string) => {
    const payload = (textToRun ?? jd).trim()
    if (payload.length < 30) {
      setError('Paste at least 30 characters of a Job Description.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/jd-resume', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jd: payload }),
      })
      const data = (await res.json()) as JdResumeResult & { error?: string }
      if (!res.ok && !data.bullets) {
        setError(data.error || 'Could not generate tailored resume.')
      } else {
        setResult(data)
      }
    } catch {
      setError('Network error while generating.')
    } finally {
      setLoading(false)
    }
  }

  const plainText = result
    ? [
        result.headline,
        '',
        result.summary,
        '',
        `Key skills: ${result.skills.join(', ')}`,
        '',
        'Project highlights:',
        ...result.bullets.map((b) => `• ${b.project}: ${b.text}`),
      ].join('\n')
    : ''

  const copyAll = async () => {
    if (!plainText) return
    try {
      await navigator.clipboard.writeText(plainText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <section id="jd-resume" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="border-b border-[#9BA1A5]/25 pb-5">
          <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
            [ JD MATCHER KA NEXT LEVEL · TAILORED RESUME ]
          </span>
          <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
            JD-Tailored Resume Generator
          </h2>
          <p className="font-mori mt-2 max-w-2xl text-sm text-[#151515]/75">
            Paste any Job Description and get interview-ready, role-specific resume bullets — copy them straight into an application.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => {
                setJd(SAMPLE_JD)
                void generate(SAMPLE_JD)
              }}
              className="font-mono-code mb-3 cursor-pointer rounded-full border border-[#2D6DC4]/30 px-3 py-1 text-[10px] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-white"
            >
              Try sample Senior Full-Stack JD
            </button>
            <textarea
              rows={7}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste a Job Description here…"
              className="font-mori w-full rounded-2xl border border-[#9BA1A5]/35 bg-white p-4 text-sm text-[#151515] outline-none placeholder:text-[#9BA1A5] focus:border-[#2D6DC4]"
            />
            {error && <p className="font-mono-code mt-2 text-xs text-rose-600">{error}</p>}
            <button
              type="button"
              disabled={loading}
              onClick={() => void generate()}
              className="font-mori-semibold mt-4 w-full cursor-pointer rounded-xl bg-[#2D6DC4] py-3 text-xs uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-92 disabled:opacity-60"
            >
              {loading ? 'Tailoring resume…' : 'Generate Tailored Resume ✦'}
            </button>
          </div>

          <div className="lg:col-span-7">
            {!result ? (
              <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#9BA1A5]/40 bg-[#F1EFED]/50 p-8 text-center">
                <p className="font-writer text-2xl text-[#151515]/85">Your tailored one-pager</p>
                <p className="font-mori mt-2 max-w-md text-xs leading-relaxed text-[#151515]/65">
                  Headline, summary, matched skills and JD-mirrored project bullets appear here —
                  ready to copy into LinkedIn, an application form, or an email.
                </p>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-[#2D6DC4]/25 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#9BA1A5]/20 pb-4">
                  <div>
                    <h3 className="font-writer text-2xl text-[#151515]">{result.headline}</h3>
                    <p className="font-mono-code mt-1 text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">
                      {result.source === 'claude' ? 'Generated by Claude' : 'Generated by template engine'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyAll()}
                    className="font-mono-code cursor-pointer rounded-lg border border-[#2D6DC4]/30 px-3.5 py-2 text-[11px] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-white"
                  >
                    {copied ? '✓ Copied!' : 'Copy All ⧉'}
                  </button>
                </div>
                <p className="font-mori text-sm leading-relaxed text-[#151515]/85">{result.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.skills.map((s) => (
                    <span key={s} className="font-mono-code rounded-full bg-[#2D6DC4]/10 px-2.5 py-1 text-[11px] text-[#2D6DC4]">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="space-y-3 pt-1">
                  {result.bullets.map((b, i) => (
                    <div key={i} className="rounded-xl bg-[#F1EFED]/70 p-4">
                      <p className="font-mori-semibold text-xs uppercase tracking-[0.04em] text-[#2D6DC4]">{b.project}</p>
                      <p className="font-mori mt-1 text-sm leading-relaxed text-[#151515]/85">• {b.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
