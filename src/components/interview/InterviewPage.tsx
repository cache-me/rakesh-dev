'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import type { InterviewAnswer } from '@/app/api/interview/route'
import { cn } from '@/lib/utils'

const CATEGORIES: { id: string; label: string; questions: string[] }[] = [
  {
    id: 'behavioral',
    label: 'Behavioral',
    questions: [
      'Tell me about a time you shipped something under a tight deadline.',
      'Describe a production incident you owned end to end.',
      'How do you handle disagreement with a product manager?',
    ],
  },
  {
    id: 'technical',
    label: 'Technical',
    questions: [
      'How do you keep APIs type-safe between the frontend and backend?',
      'Walk me through how you built a RAG feature in production.',
      'How do you structure a large Next.js codebase?',
    ],
  },
  {
    id: 'system-design',
    label: 'System Design',
    questions: [
      'Design a citizen e-services portal like Apuni Sarkar that handles peak rush reliably.',
      'How would you design a reliable payments ledger?',
      'How would you scale an LLM workflow builder for many teams?',
    ],
  },
  {
    id: 'culture',
    label: 'Culture Fit',
    questions: [
      'Why should we hire you over other candidates?',
      'What kind of team and engineering culture do you do your best work in?',
      'Where do you want to grow in the next two years?',
    ],
  },
]

interface Turn {
  question: string
  answer: string
  sources: string[]
}

export function InterviewPage() {
  const [category, setCategory] = useState(CATEGORIES[0].id)
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const active = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0]

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns, loading])

  const ask = async (q: string) => {
    const trimmed = q.trim()
    if (!trimmed || loading) return
    setLoading(true)
    setError('')
    setQuestion('')
    try {
      const res = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      })
      const data = (await res.json()) as InterviewAnswer & { error?: string }
      if (!res.ok) {
        setError(data.error || 'Could not get an answer.')
        setQuestion(trimmed)
      } else {
        setTurns((prev) => [...prev, { question: trimmed, answer: data.answer, sources: data.sources }])
      }
    } catch {
      setError('Network error. Please try again.')
      setQuestion(trimmed)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#FEFCF4] px-6 pb-24 pt-28 text-[#151515] md:px-12">
      <div className="mx-auto max-w-[1100px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#9BA1A5]/25 pb-5">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#9BA1A5]">
              [ AI MOCK INTERVIEW · CLAUDE + PORTFOLIO RAG ]
            </span>
            <h1 className="font-writer mt-2 text-4xl tracking-[-0.03em] text-[#2D6DC4] md:text-6xl">Interview Rakesh</h1>
            <p className="font-mori mt-2 max-w-2xl text-sm text-[#151515]/75">
              Ask the questions you would ask in a real interview. Answers are generated from Rakesh&apos;s actual
              projects and experience — a fast pre-screen before you book the real call.
            </p>
          </div>
          <Link
            href="/work-with-me"
            className="font-mori-semibold rounded-xl bg-[#FAD13B] px-5 py-3 text-xs uppercase tracking-[0.08em] text-[#151515] transition-transform hover:scale-[1.02]"
          >
            Book the real interview →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    'font-mono-code cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] transition-colors',
                    category === c.id
                      ? 'border-[#2D6DC4] bg-[#2D6DC4] text-[#FEFCF4]'
                      : 'border-[#2D6DC4]/30 text-[#2D6DC4] hover:bg-[#2D6DC4]/10',
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {active.questions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => void ask(q)}
                  className="font-mori w-full cursor-pointer rounded-xl border border-[#9BA1A5]/25 bg-[#F1EFED]/60 p-3.5 text-left text-sm text-[#151515]/85 transition-colors hover:border-[#2D6DC4] hover:bg-white disabled:opacity-60"
                >
                  {q}
                </button>
              ))}
            </div>
            <p className="font-mono-code text-[10px] leading-relaxed text-[#9BA1A5]">
              AI simulation grounded in this portfolio — not Rakesh&apos;s literal words. Verify anything important on a call.
            </p>
          </aside>

          <section className="flex min-h-[480px] flex-col rounded-2xl border border-[#9BA1A5]/25 bg-white lg:col-span-8">
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {turns.length === 0 && !loading && (
                <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                  <p className="font-writer text-2xl text-[#2D6DC4]">Your interview room</p>
                  <p className="font-mori mt-2 max-w-sm text-xs leading-relaxed text-[#151515]/65">
                    Pick a question on the left or type your own below. Behavioral answers come back in STAR format.
                  </p>
                </div>
              )}

              {turns.map((t, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-end">
                    <p className="font-mori max-w-[85%] rounded-2xl rounded-br-sm bg-[#2D6DC4] px-4 py-2.5 text-sm text-[#FEFCF4]">
                      {t.question}
                    </p>
                  </div>
                  <div className="flex flex-col items-start">
                    <p className="font-mono-code mb-1 text-[10px] uppercase tracking-[0.06em] text-[#9BA1A5]">Rakesh (AI)</p>
                    <p className="font-writer-text max-w-[92%] whitespace-pre-wrap rounded-2xl rounded-bl-sm border border-[#2D6DC4]/15 bg-[#F1EFED] px-4 py-3 text-sm leading-relaxed text-[#151515]">
                      {t.answer}
                    </p>
                    {t.sources.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {t.sources.map((s) => (
                          <span key={s} className="font-mono-code rounded border border-[#2D6DC4]/20 px-1.5 py-0.5 text-[9px] text-[#2D6DC4]">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <p className="font-mono-code animate-pulse text-xs text-[#2D6DC4]">Rakesh is thinking about that…</p>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void ask(question)
              }}
              className="flex items-center gap-2 border-t border-[#9BA1A5]/20 p-3"
            >
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask your own interview question…"
                className="font-mori flex-1 rounded-xl border border-[#9BA1A5]/35 bg-[#FEFCF4] px-3.5 py-2.5 text-sm text-[#151515] outline-none placeholder:text-[#9BA1A5] focus:border-[#2D6DC4]"
              />
              <button
                type="submit"
                disabled={loading || question.trim().length < 8}
                className="font-mori-semibold cursor-pointer rounded-xl bg-[#2D6DC4] px-5 py-2.5 text-xs uppercase tracking-[0.06em] text-[#FEFCF4] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                Ask
              </button>
            </form>
            {error && <p className="font-mono-code px-4 pb-3 text-xs text-rose-600">{error}</p>}
          </section>
        </div>
      </div>
    </main>
  )
}
