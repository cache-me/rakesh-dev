'use client'

import Link from 'next/link'
import { useState } from 'react'

import type { JdMatchResult } from '@/app/api/jd-match/route'

const SAMPLE_JDS = [
  {
    label: 'Senior Full-Stack (Next.js + Postgres)',
    text: 'We are hiring a Senior Full-Stack Engineer with 3+ years of experience in TypeScript, React, Next.js, Node.js, PostgreSQL, and Docker. You will own end-to-end features, design scalable REST APIs, optimize database queries, and collaborate closely with product.',
  },
  {
    label: 'AI / Product Engineer (LLM + RAG)',
    text: 'Looking for a Product-minded AI Engineer to build production LLM features, RAG pipelines, vector search, and responsive React/TypeScript interfaces. Experience with PostgreSQL, API guardrails, and cloud deployments is a strong plus.',
  },
]

export function JdMatchSection() {
  const [jd, setJd] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<JdMatchResult | null>(null)

  const analyze = async (textToRun?: string) => {
    const payload = (textToRun ?? jd).trim()
    if (payload.length < 30) {
      setError('Paste at least 30 characters of a Job Description to analyze.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/jd-match', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jd: payload }),
      })
      const data = (await res.json()) as JdMatchResult & { error?: string }
      if (!res.ok) {
        setError(data.error || 'Could not analyze JD.')
      } else {
        setResult(data)
      }
    } catch {
      setError('Network error while analyzing JD.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="jd-match" className="relative z-30 mx-auto w-full scroll-mt-24 bg-[#FEFCF4] px-6 py-16 md:px-12 md:py-20">
      <div className="mx-auto max-w-[1280px] rounded-3xl border border-[#9BA1A5]/25 bg-[#F1EFED] p-6 text-[#151515] md:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9BA1A5]/25 pb-6">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ FOR HIRING MANAGERS & RECRUITERS · AI-POWERED ]
            </span>
            <h2 className="font-writer mt-2 text-3xl tracking-[-0.03em] text-[#2D6DC4] md:text-5xl">
              Job Description Match Analyzer
            </h2>
            <p className="font-mori mt-2 max-w-2xl text-sm text-[#151515]/75">
              Paste your open role’s JD below. My portfolio AI evaluates skill alignment, surfaces the most relevant shipped projects, and generates 3 interview talking points.
            </p>
          </div>
          <Link
            href="/resume"
            className="font-mono-code rounded-full border border-[#2D6DC4]/35 bg-[#FEFCF4] px-4 py-2 text-xs text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
          >
            View ATS Resume ↗
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {SAMPLE_JDS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setJd(s.text)
                    void analyze(s.text)
                  }}
                  className="font-mono-code cursor-pointer rounded-full border border-[#2D6DC4]/30 bg-[#FEFCF4] px-3 py-1 text-[10px] text-[#2D6DC4] transition-colors hover:bg-[#2D6DC4] hover:text-[#FEFCF4]"
                >
                  Try: {s.label}
                </button>
              ))}
            </div>
            <textarea
              rows={7}
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              placeholder="Paste a Job Description here (role, tech stack, responsibilities)…"
              className="font-mori w-full rounded-2xl border border-[#9BA1A5]/35 bg-white p-4 text-sm text-[#151515] outline-none placeholder:text-[#9BA1A5] focus:border-[#2D6DC4]"
            />
            {error && <p className="font-mono-code mt-2 text-xs text-rose-600">{error}</p>}
            <button
              type="button"
              disabled={loading}
              onClick={() => void analyze()}
              className="font-mori-semibold mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FAD13B] px-5 py-3 text-xs uppercase tracking-[0.08em] text-[#151515] shadow-xs transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {loading ? 'Analyzing Fit…' : 'Analyze Candidate Fit ✦'}
            </button>
          </div>

          <div className="lg:col-span-7">
            {!result ? (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#9BA1A5]/45 bg-[#FEFCF4] p-8 text-center">
                <p className="font-writer text-2xl text-[#2D6DC4]">Instant Fit Report</p>
                <p className="font-mori mt-2 max-w-md text-xs leading-relaxed text-[#151515]/70">
                  Click one of the sample JDs on the left or paste your own role description to see Match Score %, matched stack, relevant case studies, and interview questions.
                </p>
              </div>
            ) : (
              <div className="space-y-5 rounded-2xl border border-[#9BA1A5]/25 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#9BA1A5]/20 pb-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#FAD13B] text-[#151515]">
                      <span className="font-writer text-2xl font-bold">{result.score}%</span>
                    </div>
                    <div>
                      <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#2D6DC4]">{result.verdict}</p>
                      <p className="font-mori mt-1 text-xs leading-relaxed text-[#151515]/85">{result.summary}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">MATCHED SKILLS</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.matchedSkills.map((s) => (
                      <span key={s} className="font-mono-code rounded-full bg-[#2D6DC4]/10 px-2.5 py-1 text-[11px] text-[#2D6DC4]">
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">RELEVANT SHIPPED PROJECTS</p>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {result.relevantProjects.map((proj) => (
                      <Link
                        key={proj.slug}
                        href={`/projects/${proj.slug}`}
                        className="rounded-xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-3 transition-colors hover:border-[#2D6DC4] hover:bg-[#FEFCF4]"
                      >
                        <p className="font-mori-semibold text-xs text-[#2D6DC4]">{proj.title} →</p>
                        <p className="font-mori mt-1 text-[11px] leading-snug text-[#151515]/75">{proj.reason}</p>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono-code text-[10px] uppercase tracking-[0.08em] text-[#9BA1A5]">INTERVIEW TALKING POINTS</p>
                  <ul className="font-mori mt-2 space-y-1.5 text-xs text-[#151515]/85">
                    {result.talkingPoints.map((tp, i) => (
                      <li key={i}>
                        <span className="font-mono-code text-[#2D6DC4]">0{i + 1}.</span> {tp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
