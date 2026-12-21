import { NextResponse } from 'next/server'

import { askClaude } from '@/lib/ai/claude'
import { retrievePortfolioContext } from '@/lib/rag/portfolio-rag'

export interface InterviewAnswer {
  answer: string
  sources: string[]
  source: 'claude' | 'rag-fallback'
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { question?: string }
    const question = (body.question ?? '').trim().slice(0, 500)
    if (question.length < 8) {
      return NextResponse.json({ error: 'Please ask a complete interview question.' }, { status: 400 })
    }

    const retrieved = await retrievePortfolioContext(question, 6)
    const sources = Array.from(new Set(retrieved.slice(0, 3).map((c) => c.source)))
    const context = retrieved.map((c, i) => `[${i + 1}] (${c.source})\n${c.text}`).join('\n\n---\n\n')

    const answer = await askClaude({
      maxTokens: 1200,
      system: `You are simulating Rakesh Swain (Full-Stack Developer) answering a job-interview question, in first person.

RULES:
1. Ground every claim strictly in the PORTFOLIO CONTEXT below. Never invent employers, numbers, dates, or projects.
2. For behavioral questions use a compact STAR structure (Situation, Task, Action, Result) with labelled lines.
3. For technical / system-design questions explain the approach, trade-offs, and reference a real project from the context.
4. Keep the answer to 120-200 words, confident and conversational.
5. If the question is not an interview question about Rakesh's career, skills, or work (e.g. general coding help, trivia, essays), reply only: "That's outside this mock interview — try a behavioral, technical, or system-design question about my work."
6. If the context lacks enough detail, say so honestly in one sentence and answer with what is known.

PORTFOLIO CONTEXT:
${context}`,
      messages: [{ role: 'user', content: question }],
    })

    if (answer) {
      return NextResponse.json({ answer, sources, source: 'claude' } satisfies InterviewAnswer)
    }

    const fallback = retrieved
      .slice(0, 2)
      .map((c) => c.text.split('\n').slice(0, 4).join('\n'))
      .join('\n\n')
    return NextResponse.json({
      answer: `Here is the most relevant part of my portfolio for that question:\n\n${fallback}`,
      sources,
      source: 'rag-fallback',
    } satisfies InterviewAnswer)
  } catch (error) {
    console.error('[interview] Unexpected error:', error)
    return NextResponse.json({ error: 'Could not answer right now. Please try again.' }, { status: 500 })
  }
}
